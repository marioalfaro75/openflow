import nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '1025', 10),
      secure: false,
    });
  }
  return transporter;
}

export class EmailService {
  async send(to: string, subject: string, html: string): Promise<void> {
    const transport = getTransporter();
    await transport.sendMail({
      from: process.env.SMTP_FROM || 'noreply@openflow.dev',
      to,
      subject,
      html,
    });
  }

  async sendIncidentAssigned(
    to: string,
    incidentNumber: string,
    title: string,
  ): Promise<void> {
    await this.send(
      to,
      `[OpenFlow] Incident ${incidentNumber} assigned to you`,
      `
      <h2>Incident Assigned</h2>
      <p>You have been assigned to incident <strong>${incidentNumber}</strong>.</p>
      <p><strong>Title:</strong> ${title}</p>
      <p><a href="${process.env.APP_URL || 'http://localhost:4200'}/incidents">View in OpenFlow</a></p>
    `,
    );
  }

  async sendSLAWarning(
    to: string,
    incidentNumber: string,
    type: string,
    deadline: string,
  ): Promise<void> {
    await this.send(
      to,
      `[OpenFlow] SLA ${type} warning for ${incidentNumber}`,
      `
      <h2>SLA Warning</h2>
      <p>The ${type} SLA for incident <strong>${incidentNumber}</strong> is approaching its deadline.</p>
      <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleString()}</p>
      <p><a href="${process.env.APP_URL || 'http://localhost:4200'}/incidents">View in OpenFlow</a></p>
    `,
    );
  }

  async sendStateChange(
    to: string,
    incidentNumber: string,
    oldState: string,
    newState: string,
  ): Promise<void> {
    await this.send(
      to,
      `[OpenFlow] ${incidentNumber} status changed to ${newState}`,
      `
      <h2>Incident Updated</h2>
      <p>Incident <strong>${incidentNumber}</strong> has been updated.</p>
      <p><strong>Status:</strong> ${oldState} &rarr; ${newState}</p>
      <p><a href="${process.env.APP_URL || 'http://localhost:4200'}/incidents">View in OpenFlow</a></p>
    `,
    );
  }
}
