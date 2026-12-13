export const COMPANY = {
  name: "Summit Air Heating & Cooling",
  shortName: "Summit Air",
  phoneDisplay: "(555) 014-2200",
  phoneHref: "tel:+15550142200",
  city: "Denver, CO",
  serviceArea: "the Denver metro",
  hours: "Mon to Fri 7am to 7pm, Sat 8am to 4pm",
};

export type LeadStatus = "New" | "Contacted" | "Job Done";
export const STATUSES: LeadStatus[] = ["New", "Contacted", "Job Done"];
export const SERVICES = ["AC repair", "AC installation", "Heating repair", "Furnace tune-up", "Maintenance plan", "New system quote", "Other"] as const;
export const URGENCIES = ["Emergency, no cooling or heating", "Soon, within a few days", "Planning ahead"] as const;

export interface LeadLike {
  name: string;
  service: string;
  area: string;
  urgency: string;
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}

export function autoReplyEmail(lead: LeadLike): { subject: string; body: string } {
  return {
    subject: `We got your ${lead.service.toLowerCase()} request, ${firstName(lead.name)}`,
    body: [
      `Hi ${firstName(lead.name)},`,
      "",
      `Thanks for contacting ${COMPANY.name}. We received your request for ${lead.service.toLowerCase()} in ${lead.area}.`,
      "",
      "A member of our team will call you shortly to confirm the details and book a time that works for you.",
      "",
      `Need us sooner? Call us at ${COMPANY.phoneDisplay}.`,
      "",
      `Thanks again,`,
      `The ${COMPANY.shortName} team`,
    ].join("\n"),
  };
}

export function missedCallText(lead: LeadLike): string {
  return `Hi ${firstName(lead.name)}, this is ${COMPANY.shortName}. Sorry we missed your call. Reply here with what you need, or request a quote online and we will call you back. You can also call us at ${COMPANY.phoneDisplay}.`;
}

export function followUpText(lead: LeadLike, day: 1 | 3): string {
  if (day === 1) {
    return `Hi ${firstName(lead.name)}, this is ${COMPANY.shortName} following up on your ${lead.service.toLowerCase()} request in ${lead.area}. Would you like us to book a visit? Reply here or call ${COMPANY.phoneDisplay}.`;
  }
  return `Hi ${firstName(lead.name)}, just checking in from ${COMPANY.shortName}. We can still help with your ${lead.service.toLowerCase()} request. Reply with a good time to call, or reach us at ${COMPANY.phoneDisplay}. No pressure either way.`;
}

export function reviewRequestText(lead: LeadLike): string {
  return `Hi ${firstName(lead.name)}, thanks for choosing ${COMPANY.shortName} for your ${lead.service.toLowerCase()}. If you were happy with the work, a short review would mean a lot to our team. Thanks again for your business.`;
}
