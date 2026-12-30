# Google Sheets schema reference

These headers describe the tabs created by the Apps Script modules. The sample lead CSV contains synthetic records only.

- `Raw_Sample_Leads`: Company, Contact, Email, Org_Type, Team_Size, Signal, Source
- `Leads_Master`: Lead_Key, Company, Email, Domain, Org_Type, Score, Tier, Status, Updated_At
- `Clean_Leads`: Lead_Key, Company, Email, Domain, Org_Type, Score, Tier, Status, Dispatched_At, Last_Event
- `Review_Needed`: Lead_Key, Company, Email, Reason, Logged_At
- `Outreach_Queue`: Queue_ID, Lead_Key, Email_Masked, Template, Subject, Body_Preview, Mode, Status, Queued_At
- `Escalations`: Escalation_ID, Lead_Key, Email_Masked, Hours_Elapsed, Reason, Escalated_At
- `Webhook_Log`: Event_ID, Lead_Key, Event_Type, Auth_Status, Summary, Received_At
- `Approval_Queue`: Approval_ID, Timestamp, Company, Email_Masked, Domain, Intent, Confidence, Source, Draft_Reply, Approval_Status, Notes
- `Suppression_List`: Suppressed_Key, Type, Reason, Added_At, Source_Ref
- `Ops_Summary`: Metric, Value, Notes, Updated_At
- `System_Health`: Check_ID, Timestamp, Component, Status, Details
- `Capstone_Checkpoints`: Run_ID, Stage, Status, Updated_At, Message
- `Run_Logs`: Run_ID, Timestamp, Stage, Status, Duration_Ms, Details

