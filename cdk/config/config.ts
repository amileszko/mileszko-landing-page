interface Config {
  environments: {
    prod: Environment
  }
  repository: Repository
}

interface Environment {
  account: string
  adminApiDomainName: string
  adminInboxReplyEmail: string
  adminReceiptRuleSetName: string
  adminUserPoolDomainPrefix: string
  adminUserPoolName: string
  adminWebsiteDomainName: string
  apiDomainName: string
  apiStageName: string
  businessMailboxes: string[]
  businessMailDomainName: string
  contactEmail: string
  contactName: string
  customMailFromSubdomain: string
  googleTagManagerId: string
  indexNowKey: string
  notificationRecipientEmail: string
  notificationSenderEmail: string
  notificationSenderName: string
  region: string
  rootDomainName: string
  websiteDomainName: string
}

interface Repository {
  branch: string
  connectionArn: string
  name: string
  owner: string
}

const config: Config = {
  environments: {
    prod: {
      account: "001113062250",
      adminApiDomainName: "api.admin.mileszko.pl",
      adminInboxReplyEmail: "amadeusz@b2b.mileszko.pl",
      adminReceiptRuleSetName: "mileszko-inbound",
      adminUserPoolDomainPrefix: "mileszko-admin",
      adminUserPoolName: "mileszko-admin",
      adminWebsiteDomainName: "admin.mileszko.pl",
      apiDomainName: "api.mileszko.pl",
      apiStageName: "prod",
      businessMailboxes: [
        "kontakt",
        "amadeusz",
        "dmarc",
      ],
      businessMailDomainName: "b2b.mileszko.pl",
      contactEmail: "kontakt@b2b.mileszko.pl",
      contactName: "Amadeusz Mileszko",
      customMailFromSubdomain: "bounce",
      googleTagManagerId: "GTM-P7Z4GMRJ",
      indexNowKey: "67e2b6910d5e4531bf04c2aa4303bc38",
      notificationRecipientEmail: "amadeusz@mileszko.pl",
      notificationSenderEmail: "powiadomienia@b2b.mileszko.pl",
      notificationSenderName: "Powiadomienia - Amadeusz Mileszko",
      region: "eu-central-1",
      rootDomainName: "mileszko.pl",
      websiteDomainName: "mileszko.pl",
    },
  },
  repository: {
    branch: "main",
    connectionArn:
      "arn:aws:codeconnections:eu-central-1:001113062250:connection/edb61b32-d134-4e90-a829-1c947e4fc491",
    name: "mileszko-landing-page",
    owner: "amileszko",
  },
};

export { config, type Environment, type Repository };
