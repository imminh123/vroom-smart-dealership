import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

interface TextEdit {
  itemName: string;
  sku: string | null;
  originalText: string;
  newText: string;
}

interface TextEditsBody {
  edits: TextEdit[];
  recipientEmail?: string;
}

function buildEmailHtml(edits: TextEdit[]): string {
  const rows = edits
    .map(
      (e) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;font-weight:600;vertical-align:top;">${e.itemName}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:12px;color:#6b7280;vertical-align:top;">${e.sku || '—'}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:12px;vertical-align:top;white-space:pre-wrap;">${e.originalText}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:12px;vertical-align:top;white-space:pre-wrap;color:#16a34a;">${e.newText}</td>
      </tr>`,
    )
    .join('');

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:900px;margin:0 auto;padding:32px 0;">
    <h2 style="margin:0 0 4px;font-size:20px;color:#111827;">Equipment Text Edits</h2>
    <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">${edits.length} edit(s) submitted via debug mode</p>

    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr>
          <th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#6b7280;border-bottom:2px solid #e5e7eb;text-transform:uppercase;">Item</th>
          <th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#6b7280;border-bottom:2px solid #e5e7eb;text-transform:uppercase;">SKU</th>
          <th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#6b7280;border-bottom:2px solid #e5e7eb;text-transform:uppercase;">Original Text</th>
          <th style="padding:8px 12px;text-align:left;font-size:11px;font-weight:600;color:#6b7280;border-bottom:2px solid #e5e7eb;text-transform:uppercase;">New Text</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <div style="margin-top:32px;padding:16px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#6b7280;text-transform:uppercase;">JSON (copy for agent processing)</p>
      <pre style="margin:0;font-size:12px;line-height:1.5;color:#374151;white-space:pre-wrap;word-break:break-word;">${JSON.stringify(edits, null, 2)}</pre>
    </div>

    <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;">
      This email was sent automatically from the Vroom Drive Studio debug mode.
      Please contact <a href="mailto:studio@vroommotors.com" style="color:#9ca3af;">studio@vroommotors.com</a> for technical support.
    </p>
  </div>`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not configured');
    return res.status(500).json({ error: 'Email service not configured' });
  }

  const body = req.body as TextEditsBody;

  if (!Array.isArray(body.edits) || body.edits.length === 0) {
    return res.status(400).json({ error: 'Edits array must not be empty' });
  }

  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from: 'Vroom Drive Studio <noreply@vroommotors.com>',
      to: body.recipientEmail || 'studio@vroommotors.com',
      subject: 'Equipment text edits',
      html: buildEmailHtml(body.edits),
    });

    if (error) {
      console.error('Resend API error:', error);
      return res.status(500).json({ error: 'Failed to send email' });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Unexpected error sending email:', err);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
