# LLMLinuxCommand.com

A Django-powered web application that converts natural language queries into precise Linux commands using the Anthropic Claude API.

## Features

- 🤖 Natural language to Linux command translation
- ⚡ Fast, real-time command generation
- 📋 One-click copy to clipboard
- 🎨 Clean, modern user interface
- 🔒 Secure API key management

## Prerequisites

- Ubuntu 24.04 LTS (or similar Linux distribution)
- Python 3.12+
- PostgreSQL (for production)
- Anthropic API key ([Get one here](https://console.anthropic.com/))

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/llmlinuxcommand.git
cd llmlinuxcommand
```

### 2. Create Virtual Environment

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Create .env File

Create a `.env` file in the project root:

```bash
touch .env
```

Add the following content to `.env`:

```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=True

# Anthropic API
ANTHROPIC_API_KEY=your-anthropic-api-key-here

# Database (optional for development - uses SQLite by default)
# DB_NAME=llmlinuxcommand
# DB_USER=llmlinuxuser
# DB_PASSWORD=your-db-password
# DB_HOST=localhost
# DB_PORT=5432
```

**Generate a SECRET_KEY:**
```bash
python -c 'from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())'
```

**Important:** Never commit your `.env` file to version control!

### 5. Run Migrations

```bash
python manage.py migrate
```

### 6. Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

### 7. Run Development Server

```bash
python manage.py runserver
```

Visit `http://localhost:8000` in your browser.

## Production Deployment

### 1. Install System Dependencies

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install python3-pip python3-venv postgresql postgresql-contrib nginx -y
```

### 2. Set Up PostgreSQL

```bash
sudo -u postgres psql
```

In PostgreSQL shell:
```sql
CREATE DATABASE llmlinuxcommand;
CREATE USER llmlinuxuser WITH PASSWORD 'your_strong_password';
ALTER ROLE llmlinuxuser SET client_encoding TO 'utf8';
ALTER ROLE llmlinuxuser SET default_transaction_isolation TO 'read committed';
ALTER ROLE llmlinuxuser SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE llmlinuxcommand TO llmlinuxuser;
ALTER DATABASE llmlinuxcommand OWNER TO llmlinuxuser;
\q
```

### 3. Clone and Set Up Project

```bash
sudo mkdir -p /var/www
cd /var/www
sudo git clone https://github.com/yourusername/llmlinuxcommand.git
cd llmlinuxcommand
```

### 4. Create Virtual Environment

```bash
sudo -u www-data python3 -m venv venv
sudo -u www-data bash -c "source venv/bin/activate && pip install -r requirements.txt"
```

### 5. Create Production .env File

```bash
sudo nano .env
```

Add:
```env
SECRET_KEY=your-new-production-secret-key
DEBUG=False
DJANGO_SETTINGS_MODULE=llmlinuxcommand.settings_prod

ANTHROPIC_API_KEY=your-anthropic-api-key

DB_NAME=llmlinuxcommand
DB_USER=llmlinuxuser
DB_PASSWORD=your_strong_password
DB_HOST=localhost
DB_PORT=5432
```

Set permissions:
```bash
sudo chmod 640 .env
sudo chown www-data:www-data .env
```

### 6. Set Proper Ownership

```bash
sudo chown -R www-data:www-data /var/www/llmlinuxcommand
```

### 7. Run Migrations and Collect Static Files

```bash
sudo -u www-data bash -c "cd /var/www/llmlinuxcommand && source venv/bin/activate && export DJANGO_SETTINGS_MODULE=llmlinuxcommand.settings_prod && python manage.py migrate"
sudo -u www-data bash -c "cd /var/www/llmlinuxcommand && source venv/bin/activate && export DJANGO_SETTINGS_MODULE=llmlinuxcommand.settings_prod && python manage.py collectstatic --noinput"
```

### 8. Create Gunicorn Service

```bash
sudo nano /etc/systemd/system/gunicorn.service
```

Add:
```ini
[Unit]
Description=gunicorn daemon for LLMLinuxCommand
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/llmlinuxcommand
Environment="PATH=/var/www/llmlinuxcommand/venv/bin"
EnvironmentFile=/var/www/llmlinuxcommand/.env
ExecStart=/var/www/llmlinuxcommand/venv/bin/gunicorn \
          --workers 3 \
          --bind unix:/var/www/llmlinuxcommand/gunicorn.sock \
          llmlinuxcommand.wsgi:application

[Install]
WantedBy=multi-user.target
```

Start and enable:
```bash
sudo systemctl start gunicorn
sudo systemctl enable gunicorn
sudo systemctl status gunicorn
```

### 9. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/llmlinuxcommand
```

Add:
```nginx
server {
    listen 80;
    server_name llmlinuxcommand.com www.llmlinuxcommand.com;

    location = /favicon.ico { access_log off; log_not_found off; }
    
    location /static/ {
        alias /var/www/llmlinuxcommand/staticfiles/;
    }

    location / {
        include proxy_params;
        proxy_pass http://unix:/var/www/llmlinuxcommand/gunicorn.sock;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/llmlinuxcommand /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 10. Configure Firewall

```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

### 11. Set Up SSL (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d llmlinuxcommand.com -d www.llmlinuxcommand.com
```

## Project Structure

```
llmlinuxcommand/
├── commandgen/              # Main Django app
│   ├── static/
│   │   └── commandgen/
│   │       ├── css/
│   │       │   └── style.css
│   │       └── js/
│   │           └── main.js
│   ├── templates/
│   │   └── commandgen/
│   │       └── index.html
│   ├── views.py            # View logic
│   └── urls.py             # URL routing
├── llmlinuxcommand/        # Project settings
│   ├── settings.py         # Development settings
│   ├── settings_prod.py    # Production settings
│   ├── urls.py             # Main URL config
│   └── wsgi.py
├── manage.py
├── requirements.txt
├── .env                    # Environment variables (not in git)
├── .gitignore
└── README.md
```

## Usage Examples

Simply type natural language queries:

- "list all files in current directory"
- "find files larger than 100MB"
- "show disk usage sorted by size"
- "search for text in all files"
- "check running processes using most CPU"

## Maintenance Commands

```bash
# Restart services after code changes
sudo systemctl restart gunicorn
sudo systemctl restart nginx

# View logs
sudo journalctl -u gunicorn -f
sudo tail -f /var/log/nginx/error.log

# Update application
cd /var/www/llmlinuxcommand
sudo -u www-data git pull
sudo -u www-data bash -c "source venv/bin/activate && pip install -r requirements.txt"
sudo -u www-data bash -c "source venv/bin/activate && export DJANGO_SETTINGS_MODULE=llmlinuxcommand.settings_prod && python manage.py migrate"
sudo -u www-data bash -c "source venv/bin/activate && export DJANGO_SETTINGS_MODULE=llmlinuxcommand.settings_prod && python manage.py collectstatic --noinput"
sudo systemctl restart gunicorn
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SECRET_KEY` | Django secret key | Yes |
| `DEBUG` | Debug mode (True/False) | Yes |
| `ANTHROPIC_API_KEY` | Anthropic API key | Yes |
| `DB_NAME` | Database name | Production |
| `DB_USER` | Database user | Production |
| `DB_PASSWORD` | Database password | Production |
| `DB_HOST` | Database host | Production |
| `DB_PORT` | Database port | Production |

## Security Considerations

- Never commit `.env` files to version control
- Always use strong, unique passwords for database
- Keep `DEBUG=False` in production
- Regularly update dependencies
- Monitor API usage to prevent abuse
- Set up rate limiting for production
- Use HTTPS in production (SSL certificates)

## Technology Stack

- **Backend:** Django 5.1+
- **AI:** Anthropic Claude API (Sonnet 4)
- **Database:** PostgreSQL (production), SQLite (development)
- **Server:** Gunicorn + Nginx
- **Frontend:** Vanilla JavaScript, HTML5, CSS3

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

## Acknowledgments

- Powered by [Anthropic Claude](https://www.anthropic.com/)
- Built with [Django](https://www.djangoproject.com/)

---

**Note:** This application uses the Anthropic API which may incur costs. Monitor your usage at the [Anthropic Console](https://console.anthropic.com/).
