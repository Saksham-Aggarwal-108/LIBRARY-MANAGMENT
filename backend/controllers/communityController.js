const { FILES } = require('../config/config');
const { readJson, writeJson } = require('../models/jsonStore');

function submitContact(req, res) {
  try {
    const { name, email, subject, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required fields.'
      });
    }

    const contacts = readJson(FILES.contacts, []);
    const newEntry = {
      id: `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      email: email.trim(),
      subject: (subject || '').trim(),
      phone: (phone || '').trim(),
      message: message.trim(),
      submittedAt: new Date().toISOString()
    };

    contacts.push(newEntry);
    writeJson(FILES.contacts, contacts);

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received by our library support team.'
    });
  } catch (err) {
    console.error('Contact submit error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit contact message.' });
  }
}

function subscribeNewsletter(req, res) {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'A valid email address is required.' });
    }

    const subscribers = readJson(FILES.newsletter, []);
    const normalized = email.trim().toLowerCase();

    if (subscribers.some((s) => s.email.toLowerCase() === normalized)) {
      return res.json({
        success: true,
        message: 'You are already subscribed to the BookNest newsletter!'
      });
    }

    subscribers.push({
      id: `sub_${Date.now()}`,
      email: normalized,
      subscribedAt: new Date().toISOString()
    });
    writeJson(FILES.newsletter, subscribers);

    return res.status(201).json({
      success: true,
      message: 'Subscription successful! Welcome to BookNest reading announcements.'
    });
  } catch (err) {
    console.error('Newsletter error:', err);
    return res.status(500).json({ success: false, message: 'Failed to subscribe.' });
  }
}

module.exports = {
  submitContact,
  subscribeNewsletter
};
