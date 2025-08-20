document.addEventListener('DOMContentLoaded', function() {
    // Set username in the dashboard
    const usernameSpan = document.getElementById('username');
    if (usernameSpan) {
        // Extract username from the page title or use a default
        const titleParts = document.title.split(', ');
        usernameSpan.textContent = titleParts.length > 1 ? titleParts[1].replace('!', '') : 'User';
    }

    // Modal functionality
    const addItemModal = document.getElementById('addItemModal');
    const addItemBtn = document.getElementById('addItemBtn');
    const closeBtn = document.querySelector('.close');

    if (addItemBtn) {
        addItemBtn.addEventListener('click', function() {
            addItemModal.style.display = 'block';
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            addItemModal.style.display = 'none';
        });
    }

    window.addEventListener('click', function(event) {
        if (event.target === addItemModal) {
            addItemModal.style.display = 'none';
        }
    });

    // Add item form submission
    const addItemForm = document.getElementById('addItemForm');
    if (addItemForm) {
        addItemForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(addItemForm);
            
            fetch('/add_item', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                const messageDiv = document.getElementById('addItemMessage');
                if (data.success) {
                    messageDiv.textContent = data.message;
                    messageDiv.className = 'success';
                    addItemForm.reset();
                    setTimeout(() => {
                        messageDiv.textContent = '';
                        messageDiv.className = '';
                        addItemModal.style.display = 'none';
                    }, 1500);
                } else {
                    messageDiv.textContent = data.message;
                    messageDiv.className = 'error';
                }
            })
            .catch(error => {
                console.error('Error:', error);
            });
        });
    }

    // View bill button
    const viewBillBtn = document.getElementById('viewBillBtn');
    if (viewBillBtn) {
        viewBillBtn.addEventListener('click', function() {
            fetch('/view_bill')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    displayBill(data.bill);
                } else {
                    alert(data.message);
                }
            })
            .catch(error => {
                console.error('Error:', error);
            });
        });
    }

    // Finalize bill button
    const finalizeBillBtn = document.getElementById('finalizeBillBtn');
    if (finalizeBillBtn) {
        finalizeBillBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to finalize this bill?')) {
                fetch('/finalize_bill')
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        displayBill(data.bill);
                        alert('Bill finalized successfully! Total: $' + data.total.toFixed(2));
                    } else {
                        alert(data.message);
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                });
            }
        });
    }

    // Function to display the bill
    function displayBill(bill) {
        const billItems = document.getElementById('billItems');
        const billTotal = document.getElementById('billTotal');
        const billDisplay = document.getElementById('billDisplay');
        
        billItems.innerHTML = '';
        
        if (!bill || bill.length === 0) {
            billItems.innerHTML = '<p>Your bill is empty.</p>';
            billTotal.textContent = '';
            return;
        }
        
        let total = 0;
        bill.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'bill-item';
            itemDiv.innerHTML = `
                <span>${item.name}</span>
                <span>$${item.price.toFixed(2)}</span>
            `;
            billItems.appendChild(itemDiv);
            total += item.price;
        });
        
        billTotal.className = 'bill-total';
        billTotal.textContent = `Total: $${total.toFixed(2)}`;
        billDisplay.style.display = 'block';
    }
});