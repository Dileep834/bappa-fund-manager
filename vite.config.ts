import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import * as xlsx from 'xlsx'
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

// Mock SMS API Plugin
const mockSmsPlugin = () => ({
  name: 'mock-sms-api',
  configureServer(server: any) {
    server.middlewares.use((req: any, res: any, next: any) => {
      if (req.url === '/api/sms' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => { body += chunk.toString(); });
        req.on('end', () => {
          console.log('Received SMS Request:', body);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, message: 'SMS Sent Successfully' }));
        });
      } else {
        next();
      }
    });
  }
});

// Email Excel API Plugin
const emailReportPlugin = () => ({
  name: 'email-report-api',
  configureServer(server: any) {
    server.middlewares.use(async (req: any, res: any, next: any) => {
      if (req.url === '/api/export-email' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk: any) => { body += chunk.toString(); });
        req.on('end', async () => {
          try {
            const { expenses } = JSON.parse(body);
            
            if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS || !process.env.ADMIN_EMAIL) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              return res.end(JSON.stringify({ error: 'Email credentials not configured in .env' }));
            }

            // 1. Generate Excel
            const worksheet = xlsx.utils.json_to_sheet(expenses.map((e: any) => ({
              Date: new Date(e.date).toLocaleDateString(),
              Category: e.category,
              Description: e.description,
              'Amount (₹)': e.amount
            })));
            const workbook = xlsx.utils.book_new();
            xlsx.utils.book_append_sheet(workbook, worksheet, 'Expenses');
            const excelBuffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

            // 2. Setup Mailer
            const transporter = nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS
              }
            });

            // 3. Send Email
            await transporter.sendMail({
              from: `"Ganpati Fund Manager" <${process.env.GMAIL_USER}>`,
              to: process.env.ADMIN_EMAIL,
              subject: 'Quarterly Expense Report',
              text: 'Attached is the expense report for the last 3 months.',
              attachments: [
                {
                  filename: 'expenses_last_3_months.xlsx',
                  content: excelBuffer,
                  contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }
              ]
            });

            console.log('Successfully emailed expense report to:', process.env.ADMIN_EMAIL);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, message: 'Email sent successfully!' }));

          } catch (error: any) {
            console.error('Error sending email:', error);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: error.message || 'Failed to send email' }));
          }
        });
      } else {
        next();
      }
    });
  }
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    mockSmsPlugin(),
    emailReportPlugin()
  ],
})
