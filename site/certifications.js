// Official page for each certification tag, dated only where that page was looked up.
// null means not checked yet: do not fill one in without opening the vendor's page.
const checked=(url,lastVerified='2027-01-01')=>({url,lastVerified})
const isc2=checked('https://www.isc2.org/Certification')
const comptia=checked('https://comptia.org/certifications/which-certification')
const cisco=checked('https://cisco.com/site/us/en/learn/training-certifications/certifications/index.html')
const ciscoEnterprise=checked('https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccnp-enterprise.html')
const awsGuides=checked('https://docs.aws.amazon.com/aws-certification/latest/examguides/aws-certification-exam-guides.html')
const awsAI=checked('https://aws.amazon.com/certification/certified-ai-practitioner/')
const awsML=checked('https://aws.amazon.com/blogs/training-and-certification/updates-to-aws-certified-machine-learning-engineer-associate-mla-c02/')
const gcpML=checked('https://cloud.google.com/learn/certification/machine-learning-engineer')

export const certifications={
  'ISC2 CC':isc2,'ISC2 SSCP':isc2,'ISC2 CISSP':isc2,'ISC2 CCSP':isc2,'ISC2 CGRC':isc2,
  'CompTIA Security+':comptia,'CompTIA Network+':comptia,'CompTIA PenTest+':comptia,'CompTIA CySA+ CS0-004':comptia,
  'Cisco CCST':cisco,'Cisco CCNA':cisco,'CCNP Security':cisco,'Cisco CCNP ENCOR/ENARSI':ciscoEnterprise,'Cisco CCIE Enterprise':ciscoEnterprise,
  'AWS AI Practitioner':awsAI,'AWS AI Practitioner (AIF-C01)':awsAI,'AWS ML Engineer Associate':awsML,'AWS MLA-C02':awsML,
  'AWS Security Specialty':awsGuides,'AWS Certified Solutions Architect Associate':awsGuides,
  'AWS Certified Solutions Architect Professional':awsGuides,'AWS Certified DevOps Engineer – Professional':awsGuides,
  'Azure AI-901':checked('https://learn.microsoft.com/en-us/credentials/certifications/exams/AI-901'),
  'Azure AI-103':checked('https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/'),
  'GCP Professional ML Engineer':gcpML,'Google Cloud Professional ML Engineer':gcpML,
  'UiPath Automation Developer Associate':checked('https://academy.uipath.com/certifications','2026'),
  'GIAC GSEC':null,'GIAC GCIH':null,'EC-Council CEH':null,'OffSec OSCP+':null,'Microsoft SC-500':null,'GCP Cloud Security':null,
  'ISACA CISM':null,'CISA':null,'CRISC':null,'AWS Advanced Networking':null,'Juniper JNCIE':null,
  'FINRA SIE Foundations':null,'CMT Levels I & II':null,'CMT Level III':null,'CFA Derivatives Concepts':null,'FRM & CQF Concepts':null,
  'NVIDIA NCA-GENL':null,'NVIDIA GenAI & LLMs':null,'Databricks GenAI Engineer Associate':null,
  'ABRSM · Initial–2':null,'Trinity · Initial–2':null,'ABRSM · 3–4':null,'Trinity · 3–4':null,
  'ABRSM · 5–6':null,'Trinity · 5–6':null,'ABRSM · 7–8':null,'Trinity · 7–8':null,
  'CKAD':null,'CKA':null,'AZ-104':null,'HashiCorp Certified Terraform Associate':null,
  'Unity Certified Associate Programmer':null,'Unreal Engine fundamentals':null
}
