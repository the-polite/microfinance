import sql from "@/app/api/utils/sql";

// Get all loan applications
export async function GET() {
  try {
    const applications = await sql`
      SELECT 
        la.*,
        c.first_name,
        c.last_name,
        c.email,
        c.phone
      FROM loan_applications la
      JOIN customers c ON la.customer_id = c.id
      ORDER BY la.created_at DESC
    `;

    return Response.json({ applications });
  } catch (error) {
    console.error("Error fetching loan applications:", error);
    return Response.json(
      { error: "Failed to fetch loan applications" },
      { status: 500 },
    );
  }
}

// Create a new loan application
export async function POST(request) {
  try {
    const data = await request.json();
    const {
      customer_id,
      loan_type,
      requested_amount,
      requested_term_months,
      purpose_of_loan,
      employment_status,
      monthly_income,
      collateral_type,
      collateral_value,
    } = data;

    // Generate application ID
    const application_id = `APP${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const application = await sql`
      INSERT INTO loan_applications (
        application_id,
        customer_id,
        loan_type,
        requested_amount,
        requested_term_months,
        purpose_of_loan,
        employment_status,
        monthly_income,
        collateral_type,
        collateral_value
      ) VALUES (
        ${application_id},
        ${customer_id},
        ${loan_type},
        ${requested_amount},
        ${requested_term_months},
        ${purpose_of_loan},
        ${employment_status},
        ${monthly_income},
        ${collateral_type},
        ${collateral_value}
      ) RETURNING *
    `;

    return Response.json({ application: application[0] });
  } catch (error) {
    console.error("Error creating loan application:", error);
    return Response.json(
      { error: "Failed to create loan application" },
      { status: 500 },
    );
  }
}

// Update loan application status
export async function PUT(request) {
  try {
    const data = await request.json();
    const { id, status, reviewed_by, rejection_reason } = data;

    let updateFields = {
      application_status: status,
      reviewed_by: reviewed_by,
      reviewed_date: new Date().toISOString().split("T")[0],
    };

    if (status === "approved") {
      updateFields.approval_date = new Date().toISOString().split("T")[0];
    } else if (status === "rejected" && rejection_reason) {
      updateFields.rejection_reason = rejection_reason;
    }

    const application = await sql`
      UPDATE loan_applications 
      SET 
        application_status = ${updateFields.application_status},
        reviewed_by = ${updateFields.reviewed_by},
        reviewed_date = ${updateFields.reviewed_date},
        approval_date = ${updateFields.approval_date || null},
        rejection_reason = ${updateFields.rejection_reason || null}
      WHERE id = ${id}
      RETURNING *
    `;

    return Response.json({ application: application[0] });
  } catch (error) {
    console.error("Error updating loan application:", error);
    return Response.json(
      { error: "Failed to update loan application" },
      { status: 500 },
    );
  }
}
