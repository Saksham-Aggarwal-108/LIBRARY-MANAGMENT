import { request } from './apiClient';

export const bookService = {
  getAll() {
    return request('/books', { method: 'GET' });
  },

  getById(id) {
    return request(`/books/${id}`, { method: 'GET' });
  },

  borrow(bookId) {
    return request(`/books/${bookId}/borrow`, { method: 'POST' });
  },

  reserve(bookId) {
    return request(`/books/${bookId}/reserve`, { method: 'POST' });
  },

  returnBook(borrowingId) {
    return request(`/borrowings/${borrowingId}/return`, { method: 'POST' });
  },

  cancelReservation(reservationId) {
    return request(`/reservations/${reservationId}/cancel`, { method: 'POST' });
  }
};

export const dashboardService = {
  getData() {
    return request('/dashboard', { method: 'GET' });
  }
};

export const communityService = {
  submitContact(contactData) {
    return request('/contact', {
      method: 'POST',
      body: JSON.stringify(contactData)
    });
  },

  subscribeNewsletter(email) {
    return request('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }
};

export const chatbotService = {
  sendMessage(message, conversationId = null) {
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return Promise.reject(new Error('Please type a message before sending.'));
    }
    return request('/chatbot/message', {
      method: 'POST',
      body: JSON.stringify({
        message: message.trim(),
        conversationId: conversationId || undefined
      })
    });
  },

  clearConversation(conversationId) {
    return request('/chatbot/clear', {
      method: 'POST',
      body: JSON.stringify({ conversationId })
    }).catch(() => ({ success: true }));
  }
};
