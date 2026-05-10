# Email Automation & Reminder System

A professional-grade Python automation system for scheduling and sending personalized emails. This project features a Python backend engine and a modern React dashboard for monitoring.

## 🚀 Features
- **Contact Management**: CSV-based data source with opt-out support.
- **Dynamic Templating**: Personalized HTML emails using Jinja2.
- **Safety First**: "Dry Run" mode to test automation without sending real emails.
- **Asynchronous Processing**: Non-blocking email dispatch.
- **Logging & Auditing**: Detailed logs for success, failure, and state changes.

## 📂 Project Structure
- `python_project/main.py`: The heart of the system (Scheduler + Mailer).
- `python_project/data/`: CSV files for contacts and schedules.
- `python_project/templates/`: HTML templates for different email types.
- `python_project/logs/`: History of all automated actions.

## 🛠️ Setup Instructions (Local Python)
1. Navigate to the `python_project` folder.
2. Create a virtual environment: `python -m venv venv`
3. Activate it:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
4. Install dependencies: `pip install pandas jinja2 aiosmtplib python-dotenv`
5. Create a `.env` file with your credentials (see `.env.example`).
6. Run the automation: `python main.py`

## 📊 Learning Outcomes
- Handling large datasets with **Pandas**.
- Mastering **SMTP** and email protocols.
- Implementing **Jinja2** for modular frontend-in-backend templating.
- Designing **State Management** for non-database systems (CSV-as-a-DB).
