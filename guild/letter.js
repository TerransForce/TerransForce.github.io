// FormSubmit's AJAX endpoint can return HTTP 200 for failures and may
// encode the success flag as a string. Only report an explicit acceptance.
export async function deliver(endpoint, fields) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 16000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        ...fields,
        _template: 'table',
        _url: 'https://terransforce.github.io/guild/',
        _subject: '[Kanghui Du · Homepage] ' + (fields.subject || 'New inquiry'),
      }),
    });
    if (!response.ok) return response.status === 429 ? 'busy' : 'unknown';
    const result = await response.json();
    if (/activat/i.test(result.message || '')) return 'activation';
    if (result.success === true || result.success === 'true') return 'accepted';
    return 'rejected';
  } catch {
    return 'unknown';
  } finally {
    clearTimeout(timeout);
  }
}

export const notices = {
  activation:
    'The recipient still needs to activate this form. Your message may be queued. You can also use the email address above.',
  busy: 'The mail service is busy. Your draft is still here. Please try again later.',
  unknown: 'I couldn’t confirm submission. Your draft is still here. Retrying may send a duplicate.',
  rejected:
    'The mail service didn’t accept this message. Check the fields and try again, or use the address above.',
};
