import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    let services;

    if (category) {
      services = await sql`
        SELECT 
          id,
          service_code,
          service_name,
          service_category,
          provider_name,
          service_fee,
          status
        FROM bill_services 
        WHERE service_category = ${category} 
        AND status = 'active'
        ORDER BY provider_name, service_name
      `;
    } else {
      services = await sql`
        SELECT 
          id,
          service_code,
          service_name,
          service_category,
          provider_name,
          service_fee,
          status
        FROM bill_services 
        WHERE status = 'active'
        ORDER BY service_category, provider_name, service_name
      `;
    }

    return Response.json({
      success: true,
      services: services,
    });
  } catch (error) {
    console.error("Bill services fetch error:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to fetch bill services",
        services: [],
      },
      { status: 500 },
    );
  }
}
