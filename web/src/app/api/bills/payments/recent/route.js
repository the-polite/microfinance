import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10");
    const customerId = searchParams.get("customerId");

    let paymentsQuery;

    if (customerId) {
      paymentsQuery = sql`
        SELECT 
          bp.id,
          bp.payment_id,
          bs.service_name,
          bp.beneficiary_number,
          bp.amount,
          bp.service_fee,
          bp.total_amount,
          bp.payment_status,
          bp.reference_number,
          bp.created_at::date as created_at,
          CONCAT(c.first_name, ' ', c.last_name) as customer_name
        FROM bill_payments bp
        JOIN bill_services bs ON bp.service_id = bs.id
        JOIN customers c ON bp.customer_id = c.id
        WHERE bp.customer_id = ${customerId}
        ORDER BY bp.created_at DESC
        LIMIT ${limit}
      `;
    } else {
      paymentsQuery = sql`
        SELECT 
          bp.id,
          bp.payment_id,
          bs.service_name,
          bp.beneficiary_number,
          bp.amount,
          bp.service_fee,
          bp.total_amount,
          bp.payment_status,
          bp.reference_number,
          bp.created_at::date as created_at,
          CONCAT(c.first_name, ' ', c.last_name) as customer_name
        FROM bill_payments bp
        JOIN bill_services bs ON bp.service_id = bs.id
        JOIN customers c ON bp.customer_id = c.id
        ORDER BY bp.created_at DESC
        LIMIT ${limit}
      `;
    }

    const payments = await paymentsQuery;

    return Response.json({
      success: true,
      payments: payments.map((payment) => ({
        ...payment,
        amount: parseFloat(payment.amount),
        service_fee: parseFloat(payment.service_fee),
        total_amount: parseFloat(payment.total_amount),
      })),
    });
  } catch (error) {
    console.error("Recent payments fetch error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to fetch recent payments",
        payments: [],
      },
      { status: 500 },
    );
  }
}
