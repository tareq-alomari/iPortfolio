const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs').promises;

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT == 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Email templates
const getEmailTemplate = async (templateName, data) => {
  try {
    const templatePath = path.join(__dirname, '..', 'templates', 'emails', `${templateName}.html`);
    let template = await fs.readFile(templatePath, 'utf8');
    
    // Replace placeholders with data
    Object.keys(data).forEach(key => {
      const placeholder = new RegExp(`{{${key}}}`, 'g');
      template = template.replace(placeholder, data[key] || '');
    });
    
    return template;
  } catch (error) {
    console.error('Error loading email template:', error);
    return null;
  }
};

// Send email
const sendEmail = async ({ to, subject, template, data, html, text }) => {
  try {
    const transporter = createTransporter();
    
    let emailHtml = html;
    if (template) {
      emailHtml = await getEmailTemplate(template, data);
    }
    
    const mailOptions = {
      from: `"${process.env.SITE_NAME || 'Alomari Portfolio'}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: emailHtml,
      text: text || emailHtml?.replace(/<[^>]*>/g, '') // Strip HTML for text version
    };
    
    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Send bulk email
const sendBulkEmail = async (recipients, subject, template, data) => {
  try {
    const transporter = createTransporter();
    const emailHtml = await getEmailTemplate(template, data);
    
    const promises = recipients.map(async (to) => {
      const mailOptions = {
        from: `"${process.env.SITE_NAME || 'Alomari Portfolio'}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html: emailHtml
      };
      
      return transporter.sendMail(mailOptions);
    });
    
    const results = await Promise.allSettled(promises);
    const successful = results.filter(result => result.status === 'fulfilled').length;
    const failed = results.filter(result => result.status === 'rejected').length;
    
    return { successful, failed, results };
  } catch (error) {
    console.error('Error sending bulk email:', error);
    throw error;
  }
};

module.exports = {
  sendEmail,
  sendBulkEmail,
  createTransporter
};