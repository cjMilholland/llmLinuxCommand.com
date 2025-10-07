document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('commandForm');
    const queryInput = document.getElementById('queryInput');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const loader = submitBtn.querySelector('.loader');
    const resultSection = document.getElementById('resultSection');
    const errorSection = document.getElementById('errorSection');
    const commandOutput = document.getElementById('commandOutput');
    const errorMessage = document.getElementById('errorMessage');
    const copyBtn = document.getElementById('copyBtn');
    const notification = document.getElementById('notification');
    const exampleButtons = document.querySelectorAll('.example-btn');

    // Handle form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const query = queryInput.value.trim();
        if (!query) return;

        // Show loading state
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        loader.style.display = 'inline-block';
        errorSection.style.display = 'none';
        resultSection.style.display = 'none';

        try {
            const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;
            
            const response = await fetch('/generate/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken
                },
                body: JSON.stringify({ query: query })
            });

            const data = await response.json();

            if (data.success) {
                commandOutput.textContent = data.command;
                resultSection.style.display = 'block';
            } else {
                errorMessage.textContent = data.error || 'An error occurred. Please try again.';
                errorSection.style.display = 'block';
            }
        } catch (error) {
            errorMessage.textContent = 'Network error. Please check your connection and try again.';
            errorSection.style.display = 'block';
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            btnText.style.display = 'inline';
            loader.style.display = 'none';
        }
    });

    // Handle copy button
    copyBtn.addEventListener('click', function() {
        const text = commandOutput.textContent;
        
        navigator.clipboard.writeText(text).then(function() {
            // Show notification
            notification.classList.add('show');
            
            // Hide notification after 2 seconds
            setTimeout(function() {
                notification.classList.remove('show');
            }, 2000);
        }).catch(function(err) {
            console.error('Failed to copy:', err);
        });
    });

    // Handle example buttons
    exampleButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            const exampleQuery = this.getAttribute('data-query');
            queryInput.value = exampleQuery;
            queryInput.focus();
        });
    });

    // Focus input on load
    queryInput.focus();
});
