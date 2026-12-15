# QueueManagementWeb

create an outpatient ticket at /intake and open its tracking link. In another tab, go to /login, then click "Call next patient", "Patient arrived" and "Registration done". The tracker should follow each step and then show the patient waiting for Triage.

Test username	Station
reception	Registration (outpatient, specialist, dialysis)
labdesk	Laboratory walk-in registration
raddesk	Radiology walk-in registration

All three use the password demo123. These accounts exist only in the mock.

New test accounts (password demo123):

Username	Station page
nurse	Triage
doctor1, doctor2	Outpatient doctor pool
specialist	Specialist clinic
labtech, radtech	Laboratory, Radiology
pharmacist	Pharmacy demo12345

Use a separate, freshly opened tab for each person. To test the review loop