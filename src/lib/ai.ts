export function summarizeCustomerHistory(customerName: string, jobsCount: number, totalSpent: number, notes?: string): string {
  return `## Customer History Summary — ${customerName}

**Overview:** ${customerName} is an established account with **${jobsCount} completed service jobs** totaling **$${totalSpent.toLocaleString()}** in lifetime revenue.

**Service Pattern:** Based on available records, this customer has engaged regularly for maintenance and repair work. ${notes ? `Internal notes indicate: "${notes}"` : "No special notes on file."}

**Recommendations:**
- Schedule a proactive check-in to discuss a maintenance plan
- Review open quotations or pending follow-ups
- Consider upselling complementary services based on past job types

**Risk Level:** Low — consistent payment history and recurring engagement suggest a healthy customer relationship.`;
}

export function suggestFollowUpMessage(customerName: string, context: string): string {
  return `Hi ${customerName.split(" ")[0]},

I hope you're doing well! I wanted to follow up regarding ${context.toLowerCase()}.

We'd love to help you move forward — whether that means scheduling a convenient appointment, answering any questions, or adjusting the proposal to better fit your needs.

Please let me know a time that works for you this week, or reply to this message and I'll personally make sure you're taken care of.

Looking forward to hearing from you!

Best regards,
FieldFlow Service Team
alex@fieldflow.io | (555) 100-2000`;
}

export function generateQuotationDescription(serviceType: string, customerName: string): string {
  const templates: Record<string, string> = {
    hvac: `Professional HVAC service proposal for ${customerName}. This quotation covers diagnostic assessment, labor, and required parts for heating and cooling system repair or maintenance. All work performed by licensed technicians and backed by our 90-day workmanship guarantee. Includes system performance testing upon completion.`,
    electrical: `Licensed electrical service quotation for ${customerName}. Scope includes inspection, troubleshooting, and installation of electrical components as specified. All work complies with local building codes and NEC standards. Materials are UL-listed. Final inspection and safety verification included.`,
    plumbing: `Professional plumbing service proposal for ${customerName}. This quote covers diagnosis, repair labor, and replacement parts as outlined below. Licensed plumbers will complete all work to code. Includes pressure testing and cleanup of the work area.`,
    solar: `Turnkey solar installation proposal for ${customerName}. Includes panel supply, inverter, mounting hardware, electrical interconnection, permitting support, and system commissioning. Estimated production figures available upon site survey. 25-year manufacturer warranty on panels; 10-year workmanship warranty.`,
    cctv: `Security camera system quotation for ${customerName}. Includes IP cameras, NVR/DVR hardware, cabling, network configuration, and mobile app setup. System designed for reliable 24/7 recording with remote viewing capability. Includes 1 year of technical support.`,
    appliance: `Appliance repair service quotation for ${customerName}. Covers diagnostic evaluation, OEM or equivalent replacement parts, and skilled technician labor. Diagnosis fee is waived if repair is authorized. 90-day parts and labor warranty on completed repairs.`,
  };

  const key = Object.keys(templates).find((k) =>
    serviceType.toLowerCase().includes(k)
  );

  return (
    templates[key || "hvac"] ||
    `Professional field service quotation prepared for ${customerName}. This proposal outlines the recommended scope of work, materials, and labor required to complete the requested service to industry standards. All technicians are licensed and insured. Please review the line items below and contact us with any questions.`
  );
}
