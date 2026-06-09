const BOT_CONFIG = {
    // Вставьте сюда токен Telegram-бота и chat_id мастера
    telegramBotToken: 'YOUR_BOT_TOKEN',
    telegramChatId: 'YOUR_CHAT_ID',
};

const STEPS = [
    {
        id: 'messenger',
        message: 'Здравствуйте! 👋 Я помощник часового мастера. В каком мессенджере вам удобнее продолжить оформление заявки?',
        type: 'options',
        options: [
            'WhatsApp',
            'Telegram',
            'Продолжить здесь'
        ]
    },
    {
        id: 'greeting',
        message: 'Отлично! Что вас интересует?',
        type: 'options',
        options: [
            'Ремонт часов',
            'Подбор часов',
            'Замена батарейки',
            'Замена ремешка/браслета',
            'Полировка/чистка',
            'Другое'
        ]
    },
    {
        id: 'brand',
        message: 'Укажите марку и модель часов (если знаете):',
        type: 'text',
        placeholder: 'Например: Tissot PRX или "не знаю"'
    },
    {
        id: 'problem',
        message: 'Опишите проблему или ваш запрос подробнее:',
        type: 'text',
        placeholder: 'Что случилось с часами?'
    },
    {
        id: 'urgency',
        message: 'Насколько срочно?',
        type: 'options',
        options: [
            'Как можно скорее',
            'В течение недели',
            'Не срочно, когда будет удобно'
        ]
    },
    {
        id: 'name',
        message: 'Как вас зовут?',
        type: 'text',
        placeholder: 'Ваше имя'
    },
    {
        id: 'phone',
        message: 'Оставьте номер телефона для связи:',
        type: 'text',
        placeholder: '+7 (___) ___-__-__'
    }
];

class WatchBot {
    constructor() {
        this.currentStep = 0;
        this.answers = {};
        this.messagesEl = document.getElementById('botMessages');
        this.inputArea = document.getElementById('botInputArea');
    }

    start() {
        this.currentStep = 0;
        this.answers = {};
        this.messagesEl.innerHTML = '';
        this.inputArea.innerHTML = '';
        this.showStep();
    }

    showStep() {
        const step = STEPS[this.currentStep];
        this.addMessage(step.message, 'bot');

        if (step.type === 'options') {
            this.showOptions(step.options);
        } else if (step.type === 'text') {
            this.showTextInput(step.placeholder);
        }
    }

    addMessage(text, sender) {
        const msg = document.createElement('div');
        msg.className = `bot-msg ${sender}`;
        msg.textContent = text;
        this.messagesEl.appendChild(msg);
        this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    }

    showOptions(options) {
        const container = document.createElement('div');
        container.className = 'bot-options';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'bot-option';
            btn.textContent = opt;
            btn.addEventListener('click', () => this.handleAnswer(opt));
            container.appendChild(btn);
        });
        this.messagesEl.appendChild(container);
        this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    }

    showTextInput(placeholder) {
        this.inputArea.innerHTML = `
            <div class="bot-input-row">
                <input type="text" class="bot-input" id="botInput" placeholder="${placeholder}" />
                <button class="bot-send" id="botSend">→</button>
            </div>
        `;
        const input = document.getElementById('botInput');
        const send = document.getElementById('botSend');

        const submit = () => {
            const val = input.value.trim();
            if (val) this.handleAnswer(val);
        };

        send.addEventListener('click', submit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') submit();
        });
        input.focus();
    }

    handleAnswer(answer) {
        const step = STEPS[this.currentStep];
        this.answers[step.id] = answer;
        this.addMessage(answer, 'user');

        // Remove options if any
        const opts = this.messagesEl.querySelector('.bot-options:last-of-type');
        if (opts) opts.remove();

        this.inputArea.innerHTML = '';

        // Redirect to messenger if chosen
        if (step.id === 'messenger' && answer !== 'Продолжить здесь') {
            setTimeout(() => {
                this.redirectToMessenger(answer);
            }, 500);
            return;
        }

        this.currentStep++;

        if (this.currentStep < STEPS.length) {
            setTimeout(() => this.showStep(), 500);
        } else {
            setTimeout(() => this.finish(), 500);
        }
    }

    redirectToMessenger(messenger) {
        const text = 'Здравствуйте! Хочу оставить заявку на услуги часового мастера.';
        let url = '';

        switch (messenger) {
            case 'WhatsApp':
                url = `https://wa.me/7XXXXXXXXXX?text=${encodeURIComponent(text)}`;
                break;
            case 'Telegram':
                url = `https://t.me/username?text=${encodeURIComponent(text)}`;
                break;
        }

        this.addMessage(`Отлично! Сейчас перенаправлю вас в ${messenger}. Мастер ответит вам в ближайшее время.`, 'bot');

        setTimeout(() => {
            window.open(url, '_blank');
        }, 1000);
    }

    finish() {
        this.addMessage('Спасибо! Ваша заявка отправлена мастеру. Он свяжется с вами в ближайшее время. ⏱', 'bot');
        this.sendToTelegram();
    }

    async sendToTelegram() {
        const text = `🕐 *Новая заявка с сайта*\n\n` +
            `*Услуга:* ${this.answers.greeting}\n` +
            `*Часы:* ${this.answers.brand}\n` +
            `*Проблема:* ${this.answers.problem}\n` +
            `*Срочность:* ${this.answers.urgency}\n` +
            `*Имя:* ${this.answers.name}\n` +
            `*Телефон:* ${this.answers.phone}\n` +
            `*Связь:* ${this.answers.contact_method}`;

        try {
            await fetch(`https://api.telegram.org/bot${BOT_CONFIG.telegramBotToken}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: BOT_CONFIG.telegramChatId,
                    text: text,
                    parse_mode: 'Markdown'
                })
            });
        } catch (e) {
            console.log('Telegram send error:', e);
        }
    }
}

window.watchBot = new WatchBot();
