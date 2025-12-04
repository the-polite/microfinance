import sql from "@/app/api/utils/sql";

// Get comprehensive loan portfolio report
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const asOfDate =
      searchParams.get("as_of_date") || new Date().toISOString().split("T")[0];

    // Get all loans with customer details
    const loans = await sql`
      SELECT 
        l.*,
        c.first_name,
        c.last_name,
        c.email,
        c.phone,
        CASE 
          WHEN l.next_payment_date < CURRENT_DATE THEN 
            CURRENT_DATE - l.next_payment_date
          ELSE 0
        END as days_overdue,
        CASE 
          WHEN l.next_payment_date < CURRENT_DATE - INTERVAL '30 days' THEN 'overdue'
          WHEN l.next_payment_date < CURRENT_DATE THEN 'past_due'
          WHEN l.loan_status = 'completed' THEN 'completed'
          ELSE 'current'
        END as payment_status
      FROM loans l
      JOIN customers c ON l.customer_id = c.id
      WHERE l.disbursement_date <= ${asOfDate}
      ORDER BY l.disbursement_date DESC
    `;

    // Get loan repayment summary for each loan
    const repaymentSummary = await sql`
      SELECT 
        lr.loan_id,
        COUNT(*) as payment_count,
        SUM(lr.payment_amount) as total_payments,
        SUM(lr.principal_amount) as total_principal_paid,
        SUM(lr.interest_amount) as total_interest_paid,
        MAX(lr.payment_date) as last_payment_date
      FROM loan_repayments lr
      GROUP BY lr.loan_id
    `;

    // Create repayment lookup map
    const repaymentMap = {};
    repaymentSummary.forEach((rep) => {
      repaymentMap[rep.loan_id] = rep;
    });

    // Enhance loans with repayment data
    const enrichedLoans = loans.map((loan) => {
      const repayments = repaymentMap[loan.id] || {
        payment_count: 0,
        total_payments: 0,
        total_principal_paid: 0,
        total_interest_paid: 0,
        last_payment_date: null,
      };

      return {
        ...loan,
        ...repayments,
        collection_rate:
          loan.principal_amount > 0
            ? (parseFloat(repayments.total_principal_paid) /
                parseFloat(loan.principal_amount)) *
              100
            : 0,
      };
    });

    // Calculate portfolio statistics
    const totalLoans = loans.length;
    const totalDisbursed = loans.reduce(
      (sum, loan) => sum + parseFloat(loan.principal_amount),
      0,
    );
    const totalOutstanding = loans.reduce(
      (sum, loan) => sum + parseFloat(loan.outstanding_balance),
      0,
    );
    const totalCollected = enrichedLoans.reduce(
      (sum, loan) => sum + parseFloat(loan.total_payments || 0),
      0,
    );

    // Loan status breakdown
    const currentLoans = enrichedLoans.filter(
      (l) => l.payment_status === "current",
    );
    const pastDueLoans = enrichedLoans.filter(
      (l) => l.payment_status === "past_due",
    );
    const overdueLoans = enrichedLoans.filter(
      (l) => l.payment_status === "overdue",
    );
    const completedLoans = enrichedLoans.filter(
      (l) => l.payment_status === "completed",
    );

    // Loan type analysis
    const loanTypes = {};
    enrichedLoans.forEach((loan) => {
      if (!loanTypes[loan.loan_type]) {
        loanTypes[loan.loan_type] = {
          count: 0,
          total_amount: 0,
          outstanding_amount: 0,
        };
      }
      loanTypes[loan.loan_type].count++;
      loanTypes[loan.loan_type].total_amount += parseFloat(
        loan.principal_amount,
      );
      loanTypes[loan.loan_type].outstanding_amount += parseFloat(
        loan.outstanding_balance,
      );
    });

    // Age analysis (by disbursement date)
    const ageAnalysis = {
      "0-30_days": enrichedLoans.filter((l) => {
        const daysSince = Math.floor(
          (new Date(asOfDate) - new Date(l.disbursement_date)) /
            (1000 * 60 * 60 * 24),
        );
        return daysSince <= 30;
      }),
      "31-90_days": enrichedLoans.filter((l) => {
        const daysSince = Math.floor(
          (new Date(asOfDate) - new Date(l.disbursement_date)) /
            (1000 * 60 * 60 * 24),
        );
        return daysSince > 30 && daysSince <= 90;
      }),
      "91-180_days": enrichedLoans.filter((l) => {
        const daysSince = Math.floor(
          (new Date(asOfDate) - new Date(l.disbursement_date)) /
            (1000 * 60 * 60 * 24),
        );
        return daysSince > 90 && daysSince <= 180;
      }),
      over_180_days: enrichedLoans.filter((l) => {
        const daysSince = Math.floor(
          (new Date(asOfDate) - new Date(l.disbursement_date)) /
            (1000 * 60 * 60 * 24),
        );
        return daysSince > 180;
      }),
    };

    // Calculate key metrics
    const portfolioAtRisk =
      (overdueLoans.reduce(
        (sum, loan) => sum + parseFloat(loan.outstanding_balance),
        0,
      ) /
        totalOutstanding) *
        100 || 0;
    const collectionRate =
      totalDisbursed > 0 ? (totalCollected / totalDisbursed) * 100 : 0;
    const averageLoanSize = totalLoans > 0 ? totalDisbursed / totalLoans : 0;
    const averageInterestRate =
      totalLoans > 0
        ? loans.reduce((sum, loan) => sum + parseFloat(loan.interest_rate), 0) /
          totalLoans
        : 0;

    return Response.json({
      portfolio_overview: {
        total_loans: totalLoans,
        total_disbursed: totalDisbursed,
        total_outstanding: totalOutstanding,
        total_collected: totalCollected,
        average_loan_size: averageLoanSize,
        average_interest_rate: averageInterestRate,
      },
      loan_status: {
        current: {
          count: currentLoans.length,
          outstanding_amount: currentLoans.reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
          percentage:
            totalLoans > 0 ? (currentLoans.length / totalLoans) * 100 : 0,
        },
        past_due: {
          count: pastDueLoans.length,
          outstanding_amount: pastDueLoans.reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
          percentage:
            totalLoans > 0 ? (pastDueLoans.length / totalLoans) * 100 : 0,
        },
        overdue: {
          count: overdueLoans.length,
          outstanding_amount: overdueLoans.reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
          percentage:
            totalLoans > 0 ? (overdueLoans.length / totalLoans) * 100 : 0,
        },
        completed: {
          count: completedLoans.length,
          outstanding_amount: 0,
          percentage:
            totalLoans > 0 ? (completedLoans.length / totalLoans) * 100 : 0,
        },
      },
      loan_types: loanTypes,
      age_analysis: {
        "0-30_days": {
          count: ageAnalysis["0-30_days"].length,
          amount: ageAnalysis["0-30_days"].reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
        },
        "31-90_days": {
          count: ageAnalysis["31-90_days"].length,
          amount: ageAnalysis["31-90_days"].reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
        },
        "91-180_days": {
          count: ageAnalysis["91-180_days"].length,
          amount: ageAnalysis["91-180_days"].reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
        },
        over_180_days: {
          count: ageAnalysis["over_180_days"].length,
          amount: ageAnalysis["over_180_days"].reduce(
            (sum, l) => sum + parseFloat(l.outstanding_balance),
            0,
          ),
        },
      },
      key_metrics: {
        portfolio_at_risk: portfolioAtRisk,
        collection_rate: collectionRate,
        default_rate:
          totalLoans > 0 ? (overdueLoans.length / totalLoans) * 100 : 0,
        average_collection_period:
          enrichedLoans.filter((l) => l.total_payments > 0).length > 0
            ? enrichedLoans
                .filter((l) => l.total_payments > 0)
                .reduce((sum, l) => {
                  const daysSince = Math.floor(
                    (new Date(asOfDate) - new Date(l.disbursement_date)) /
                      (1000 * 60 * 60 * 24),
                  );
                  return sum + daysSince;
                }, 0) / enrichedLoans.filter((l) => l.total_payments > 0).length
            : 0,
      },
      detailed_loans: enrichedLoans,
      as_of_date: asOfDate,
    });
  } catch (error) {
    console.error("Error generating loan portfolio report:", error);
    return Response.json(
      { error: "Failed to generate loan portfolio report" },
      { status: 500 },
    );
  }
}
