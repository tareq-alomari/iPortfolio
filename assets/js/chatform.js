// sk-5f511be9b4bd449ebbfa9660863595cc

document.getElementById('send-btn').addEventListener('click', async () => {
    const userInput = document.getElementById('user-input').value;
    const chatBox = document.getElementById('chat-box');

    // إضافة رسالة المستخدم إلى واجهة المحادثة
    chatBox.innerHTML += `<div class="user-message">${userInput}</div>`;

    // إرسال الطلب إلى الخادم
    try {
      const response = await fetch('/deepseek', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userInput })
      });

      const data = await response.json();
      const botMessage = data.choices[0].message.content;

      // إضافة رد DeepSeek إلى واجهة المحادثة
      chatBox.innerHTML += `<div class="bot-message">${botMessage}</div>`;
    } catch (error) {
      console.error('Error:', error);
    }

    // مسح حقل الإدخال
    document.getElementById('user-input').value = '';
  });