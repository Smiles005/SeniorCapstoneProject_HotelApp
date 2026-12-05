<!--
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
-->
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
## Project Description and Feature Outline

This is the Senior Capstone Project for the 2027 Benedictine College Computer Science Department. 

We are building an inclusive hotel management website for our client, a hotel owner in Atchison. The website will include functionality will include the follwing:

- Scheduling
	+ Show list of what employees are scheduled and when.
	+ Allow management to assigned tasks to a specific employee.
- Data Management
	+ Automatic/Semi-automatic retreival of sales, occupancy, and other data from relevant web portals.
	+ Collect, store, and chart data on the time it takes each emplyee to clean a room and calculate a score (this score is internal to the Hotel already, we do not design it).
- Housekeeping Management
	+ Manage Room Inspections
		+ Allow supervisors to mark individual rooms as "Clean" or "Dirty."
		+ Allow housekeeprs or supervisors to make comments on individual rooms.
		+ Allow housekeepers to mark a room they are assigned as "Ready to be Inspected."
	+ Work Orders
		+ Allow management and employees to place work orders.
		+ Allow supervisors to clear said work orders.
- Account Management
	+ Allow supervisor to create, edit, and delete account details.
	+ Allow employees to request to reset their passwords.
	+ Establish various user roles for permissions purposes.
- Dashboard
	+ Create a comprehensive managerial dashboard that displays at least 3 different metrics and includes links to all relevant pages.
	+ test commit

This is a tentative list subject to change based on later design decision, requests from the client, and available development time.

## Stack

MySQL and PHP is being used for the database, PHP (primarily) is being used for the backened, and the frontend is using PHP/HTML/CSS/JavaScript.
The database is diagramed in draw.io. Virtualization is done in VMWare Workstation Pro.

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
