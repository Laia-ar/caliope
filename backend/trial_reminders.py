import os
import time
from datetime import datetime, timedelta, timezone
from html import escape

from app import AR_TZ, app, _send_email
from extensions import db
from models import User


def send_due_trial_reminders(now=None):
    now = now or datetime.utcnow()
    users = User.query.filter(
        User.trial_expires_at.isnot(None),
        User.trial_expires_at > now,
        User.trial_expires_at <= now + timedelta(hours=48),
        User.trial_reminder_sent_at.is_(None),
        User.email_verified_at.isnot(None),
        db.or_(User.is_disabled == False, User.is_disabled.is_(None)),
    ).all()

    sent_count = 0
    for user in users:
        expires_at = user.trial_expires_at.replace(tzinfo=timezone.utc).astimezone(AR_TZ)
        expiry_date = expires_at.strftime('%d/%m/%Y')
        text_body = (
            f"Hola {user.name},\n\n"
            f"Tu prueba gratuita de Calíope está por terminar: vence el {expiry_date}.\n\n"
            "Si querés seguir usando Calíope, podés suscribirte escribiendo a hola@laia.ar.\n\n"
            "— Equipo Calíope"
        )
        html_body = (
            f"<p>Hola {escape(user.name)},</p>"
            f"<p>Tu prueba gratuita de Calíope está por terminar: vence el {expiry_date}.</p>"
            "<p>Si querés seguir usando Calíope, podés suscribirte escribiendo a "
            '<a href="mailto:hola@laia.ar">hola@laia.ar</a>.</p>'
            "<p>— Equipo Calíope</p>"
        )

        try:
            sent = _send_email(
                user.email,
                'Tu prueba de Calíope está por terminar',
                text_body,
                html_body,
            )
        except Exception as error:
            app.logger.error(f"[Trial Reminder] Error enviando email a user_id={user.id}: {error}")
            continue

        if not sent:
            app.logger.error(f"[Trial Reminder] Email no enviado a user_id={user.id}")
            continue

        user.trial_reminder_sent_at = datetime.utcnow()
        db.session.commit()
        sent_count += 1
        app.logger.info(f"[Trial Reminder] Email enviado a user_id={user.id}")

    return sent_count


def run_forever():
    interval = int(os.getenv('TRIAL_REMINDER_INTERVAL_SECONDS', '3600'))
    while True:
        try:
            with app.app_context():
                sent_count = send_due_trial_reminders()
            app.logger.info(f"[Trial Reminder] Envíos completados: {sent_count}")
        except Exception as error:
            app.logger.error(f"[Trial Reminder] Error del proceso: {error}")
        time.sleep(interval)


if __name__ == '__main__':
    run_forever()
