const DMARC_REPORT_LOCAL_PART = "dmarc";
const ICLOUD_SPF_RECORD = "v=spf1 include:icloud.com ~all";
const SES_SPF_RECORD = "v=spf1 include:amazonses.com -all";

const buildBusinessDmarcRecord = (domain: string): string =>
  `v=DMARC1; p=quarantine; rua=mailto:${DMARC_REPORT_LOCAL_PART}@${domain}; adkim=s; aspf=s; pct=100`;

const buildRootDmarcRecord = (domain: string): string =>
  `v=DMARC1; p=none; rua=mailto:${DMARC_REPORT_LOCAL_PART}@${domain}; adkim=r; aspf=r; pct=100`;

export {
  buildBusinessDmarcRecord,
  buildRootDmarcRecord,
  ICLOUD_SPF_RECORD,
  SES_SPF_RECORD,
};
