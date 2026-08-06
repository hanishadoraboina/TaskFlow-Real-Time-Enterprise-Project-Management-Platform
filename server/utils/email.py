import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def send_invitation_email(to_email, inviter_name, board_title, role, register_link="http://localhost:5173/register"):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", 587))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    smtp_from = os.getenv("SMTP_FROM", "no-reply@taskflow.com")
    
    subject = f"Invite to collaborate: Board '{board_title}'"
    html_content = f"""
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #2563EB;">You've been invited to collaborate!</h2>
        <p>Hello,</p>
        <p><strong>{inviter_name}</strong> has invited you to collaborate on the Kanban board <strong>"{board_title}"</strong> as a <strong>{role}</strong>.</p>
        <p>Click the link below to get started:</p>
        <p>
          <a href="{register_link}" style="display: inline-block; padding: 10px 20px; background-color: #2563EB; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Join Board Collaboration
          </a>
        </p>
        <p>If you don't have an account, you can quickly sign up using the same link.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 11px; color: #999;">This is an automated message from TaskFlow Clone.</p>
      </body>
    </html>
    """
    
    # Print invite to console for local simulation (extremely useful)
    print("\n" + "="*80)
    print(f"[EMAIL SIMULATION] Sending invitation to: {to_email}")
    print(f"Subject: {subject}")
    print(f"Inviter: {inviter_name}")
    print(f"Board: {board_title}")
    print(f"Role: {role}")
    print(f"Link: {register_link}")
    print("="*80 + "\n")
    
    # Try sending real email if SMTP is configured
    if smtp_host and smtp_user and smtp_pass:
        try:
            msg = MIMEMultipart()
            msg['From'] = smtp_from
            msg['To'] = to_email
            msg['Subject'] = subject
            msg.attach(MIMEText(html_content, 'html'))
            
            with smtplib.SMTP(smtp_host, smtp_port) as server:
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.sendmail(smtp_from, to_email, msg.as_string())
            print(f"[SMTP] Email sent successfully to {to_email}!")
            return True
        except Exception as e:
            print(f"[SMTP ERROR] Failed to send email to {to_email}: {e}")
            return False
    else:
        print("[SMTP] Skipping real email send (SMTP settings not configured). Console simulator print only.")
        return True
