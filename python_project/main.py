import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import jinja2
import pandas as pd
import datetime
import os
import logging

# Setup Logging
logging.basicConfig(
    filename='logs/automation.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

class EmailAutomator:
    def __init__(self, smtp_server, smtp_port, sender_email, sender_password):
        self.smtp_server = smtp_server
        self.smtp_port = smtp_port
        self.sender_email = sender_email
        self.sender_password = sender_password
        self.template_loader = jinja2.FileSystemLoader(searchpath="./templates")
        self.template_env = jinja2.Environment(loader=self.template_loader)

    def send_email(self, recipient_email, subject, body, dry_run=True):
        if dry_run:
            print(f"[DRY RUN] Sending email to {recipient_email}")
            print(f"Subject: {subject}")
            logging.info(f"DRY RUN: Email to {recipient_email} simulated.")
            return True

        try:
            msg = MIMEMultipart()
            msg['From'] = self.sender_email
            msg['To'] = recipient_email
            msg['Subject'] = subject
            msg.attach(MIMEText(body, 'html'))

            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.sender_email, self.sender_password)
                server.send_message(msg)
            
            logging.info(f"SUCCESS: Email sent to {recipient_email}")
            return True
        except Exception as e:
            logging.error(f"FAILED: Email to {recipient_email} error: {str(e)}")
            return False

    def process_reminders(self, dry_run=True):
        print("Starting reminder processing...")
        contacts = pd.read_csv('data/contacts.csv')
        reminders = pd.read_csv('data/reminders.csv')
        
        now = datetime.datetime.now()
        
        for index, row in reminders.iterrows():
            if row['status'] != 'scheduled':
                continue
                
            scheduled_time = datetime.datetime.strptime(row['scheduled_time'], '%Y-%m-%d %H:%M:%S')
            
            if scheduled_time <= now:
                # Find contact
                contact = contacts[contacts['id'] == row['contact_id']].iloc[0]
                
                if contact['status'] == 'unsubscribed':
                    logging.warning(f"SKIPPED: {contact['email']} is unsubscribed.")
                    continue

                # Render template
                try:
                    template = self.template_env.get_template(f"{row['template_name']}.html")
                    body = template.render(name=contact['name'], event_name="Meeting", time=row['scheduled_time'])
                    
                    if self.send_email(contact['email'], "Action Required: Reminder", body, dry_run):
                        reminders.at[index, 'status'] = 'sent'
                except Exception as e:
                    logging.error(f"TEMPLATE ERROR: {str(e)}")
        
        # Save updated status
        reminders.to_csv('data/reminders.csv', index=False)
        print("Processing complete.")

if __name__ == "__main__":
    # In a real app, use environment variables for passwords!
    # EMAIL_PWD = os.getenv('EMAIL_PASSWORD')
    
    automator = EmailAutomator(
        smtp_server="smtp.gmail.com",
        smtp_port=587,
        sender_email="your-email@gmail.com",
        sender_password="your-app-password"
    )
    
    # Run in Dry Run mode by default for safety
    automator.process_reminders(dry_run=True)
