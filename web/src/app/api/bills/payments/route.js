import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { serviceId, beneficiaryNumber, amount, customerId, accountId } =
      await request.json();

    // Validate required fields
    if (
      !serviceId ||
      !beneficiaryNumber ||
      !amount ||
      !customerId ||
      !accountId
    ) {
      return Response.json(
        { success: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get service details
    const serviceQuery = await sql`
      SELECT * FROM bill_services WHERE id = ${serviceId} AND status = 'active'
    `;

    if (serviceQuery.length === 0) {
      return Response.json(
        { success: false, error: "Service not found" },
        { status: 404 },
      );
    }

    const service = serviceQuery[0];
    const serviceFee = parseFloat(service.service_fee || 0);
    const totalAmount = parseFloat(amount) + serviceFee;

    // Check if customer has sufficient balance
    const accountQuery = await sql`
      SELECT balance FROM savings_accounts 
      WHERE id = ${accountId} AND customer_id = ${customerId} AND status = 'active'
    `;

    if (accountQuery.length === 0) {
      return Response.json(
        { success: false, error: "Account not found" },
        { status: 404 },
      );
    }

    const currentBalance = parseFloat(accountQuery[0].balance);
    if (currentBalance < totalAmount) {
      return Response.json(
        { success: false, error: "Insufficient balance" },
        { status: 400 },
      );
    }

    // Generate payment ID
    const paymentId = `PAY${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const referenceNumber = `REF${Date.now()}`;

    // Create bill payment record and update account balance in transaction
    const [payment] = await sql.transaction([
      sql`
        INSERT INTO bill_payments (
          payment_id,
          customer_id,
          service_id,
          account_id,
          beneficiary_number,
          amount,
          service_fee,
          total_amount,
          payment_status,
          reference_number
        ) VALUES (
          ${paymentId},
          ${customerId},
          ${serviceId},
          ${accountId},
          ${beneficiaryNumber},
          ${amount},
          ${serviceFee},
          ${totalAmount},
          'completed',
          ${referenceNumber}
        )
        RETURNING *
      `,
      sql`
        UPDATE savings_accounts 
        SET balance = balance - ${totalAmount},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${accountId}
      `,
      sql`
        INSERT INTO transactions (
          transaction_id,
          customer_id,
          account_id,
          transaction_type,
          amount,
          balance_after,
          description,
          reference_number
        ) VALUES (
          ${"TXN" + Date.now()},
          ${customerId},
          ${accountId},
          'bill_payment',
          ${-totalAmount},
          ${currentBalance - totalAmount},
          ${"Bill payment: " + service.service_name + " for " + beneficiaryNumber},
          ${referenceNumber}
        )
      `,
    ]);

    return Response.json({
      success: true,
      message: "Payment processed successfully",
      payment: {
        paymentId: paymentId,
        referenceNumber: referenceNumber,
        amount: amount,
        serviceFee: serviceFee,
        totalAmount: totalAmount,
        status: "completed",
      },
    });
  } catch (error) {
    console.error("Bill payment error:", error);
    return Response.json(
      {
        success: false,
        error: "Payment processing failed",
      },
      { status: 500 },
    );
  }
}
