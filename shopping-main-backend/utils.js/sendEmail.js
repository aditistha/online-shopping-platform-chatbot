const nodemailer = require('nodemailer');

const sendEmail = async ({ email, subject, message }) => {
  try {
    // Create transporter using Gmail's SMTP configuration
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'pawandahal9823@gmail.com',  // Your Gmail address
        pass: 'kilq blwf uwsj xwfa',         // Your App Password (Generated from Google)
      },
      tls: {
        rejectUnauthorized: false, // This bypasses issues with SSL certificates, helpful for some environments
      },
    });

    // Set up email options
    const mailOptions = {
      from: 'pawandahal9823@gmail.com',
      to: email,
      subject: subject,
      text: message, // Send as plain text
    };

    // Send the email and wait for the result
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${email}`);
  } catch (error) {
    // Log the error details for better debugging
    console.error(`Error sending email: ${error.message}`);
    console.error(`Detailed Error: ${JSON.stringify(error)}`);

    // Rethrow the error so the controller can handle it
    throw new Error('Error sending email, please try again later.');
  }
};

module.exports = sendEmail;
