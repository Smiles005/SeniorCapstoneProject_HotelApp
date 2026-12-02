Basic Ideas
Hotel App

What Platforms? Ios, Android, Computer
GitHub for Agile
Git Extensions for Pull requests
Teams For different aspects 
Where is the data export from and what format will it be in.
Ask About Payment


Format
Main
	Payroll
		Scheduling
	Senerios
		Forecast
			Data Import
		Actuals
   	Housekeeping assistance
		Housekeepers
			Room Cleaned
				Notifications to supervisor
		Supervisor Communication
		Work Orders
			Photo Upload
		Housekeeping Inspections
			Score rooms
				Add photos
		Recognition system
			Scoring
				Use Score to track best job 
				Track average time
				Combine average time and best score to see best overall to compare with other employees on job for the day
			Frequent Issues
			Streak
				Set Benchmarks **admin only
	Accounting
		AI: Find reoccurring Expenses
		Daily Journal Entries	
		Accounts Payable
			Photo Upload of invoices **Track price in image and 
		Cost Per
	Scheduler
		Assigner
				**Time Check
				**Task Reocuring Scheduler
			Equipment and inventory Records **Expiration date tracking **Used Elsewhere for  Breakfast **and track cleaning supplies
			Daily Tasks
			Work Orders
			Preventative Maintenance
			Fire and Life Safety 
			Projects 
	Breakfast Helper
		Recipes
		Order Guide ***based on inventory **price Tracking
		Calculate Used Food from recipes
		Photo Upload of waste **AI To calculate value of wasted food

	dashboard/homepage
		Manager **3 department metrics to be shown 
		Others
	Deliver Hospitality
		Notifications to clocked in
		Notification recap for those that clock in
		Guest Issues
		Needs recovery
			Tasks unfinished causing poor impacts
			Other
		Run with it
			Input Good to Knows
				Suggestions for that customer to make it more 
		

	User Roles that distinguish access with multiple roles
	Allow role creaction and privilege assigned

## Running the Front End

The prototype UI lives in **`FrontEnd/`** (modular HTML/CSS/JS). It combines the expanded housekeeping prototype from `Housekeeping.html` (floor tabs, floors 1–3) with the maintenance work-order flows (browse, submit, edit, local demo persistence).

`Housekeeping.html` is kept as a single-file snapshot; use **`FrontEnd/`** for day-to-day development and demos.

From the `FrontEnd` directory/folder, start an HTTP server.  

**Using Python:**
```
python3 -m http.server 8765  # run from FrontEnd
```
**Using JavaScript:**
```
# run once to install http-server
npm install --global http-server 

http-server . # run from FrontEnd
# OR
http-server . -c-1 # adding -c-1 disables caching
```	
