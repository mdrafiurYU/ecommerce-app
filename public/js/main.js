// Cart functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeCart();
    initializeCheckout();
});

function initializeCart() {
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart, .add-to-cart-detail').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.dataset.productId;
            const quantity = document.getElementById('quantity') ? 
                parseInt(document.getElementById('quantity').value) : 1;
            
            addToCart(productId, quantity);
        });
    });

    // Cart quantity updates
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.dataset.productId;
            const input = document.querySelector(`.quantity-input[data-product-id="${productId}"]`);
            let quantity = parseInt(input.value);
            
            if (this.classList.contains('minus')) {
                quantity = Math.max(1, quantity - 1);
            } else {
                quantity += 1;
            }
            
            input.value = quantity;
            updateCartItem(productId, quantity);
        });
    });

    // Remove item from cart
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.dataset.productId;
            removeFromCart(productId);
        });
    });
}

function initializeCheckout() {
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const cancelCheckout = document.getElementById('cancel-checkout');
    const closeBtn = document.querySelector('.close');
    const checkoutForm = document.getElementById('checkout-form');

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            checkoutModal.style.display = 'block';
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            checkoutModal.style.display = 'none';
        });
    }

    if (cancelCheckout) {
        cancelCheckout.addEventListener('click', () => {
            checkoutModal.style.display = 'none';
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            processCheckout(this);
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            checkoutModal.style.display = 'none';
        }
    });
}

async function addToCart(productId, quantity) {
    try {
        const response = await fetch('/cart/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ productId, quantity })
        });

        const data = await response.json();
        
        if (data.success) {
            updateCartCount(data.cartCount);
            showNotification('Product added to cart!', 'success');
        } else {
            showNotification('Failed to add product to cart', 'error');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Error adding product to cart', 'error');
    }
}

async function updateCartItem(productId, quantity) {
    try {
        const response = await fetch('/cart/update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ productId, quantity })
        });

        const data = await response.json();
        
        if (data.success) {
            updateCartDisplay(data.cart, data.total);
        }
    } catch (error) {
        console.error('Error updating cart:', error);
    }
}

async function removeFromCart(productId) {
    try {
        const response = await fetch(`/cart/remove/${productId}`, {
            method: 'DELETE'
        });

        const data = await response.json();
        
        if (data.success) {
            updateCartCount(data.cartCount);
            // Remove item from DOM
            const itemElement = document.querySelector(`.cart-item[data-product-id="${productId}"]`);
            if (itemElement) {
                itemElement.remove();
            }
            updateTotalDisplay(data.total);
            showNotification('Item removed from cart', 'success');
            
            // Check if cart is empty
            if (data.cartCount === 0) {
                location.reload();
            }
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
        showNotification('Error removing item from cart', 'error');
    }
}

async function processCheckout(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/checkout/process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (response.redirected) {
            window.location.href = response.url;
        } else {
            const result = await response.json();
            if (!result.success) {
                showNotification('Checkout failed: ' + result.error, 'error');
            }
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showNotification('Checkout processing failed', 'error');
    }
}

function updateCartCount(count) {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

function updateCartDisplay(cart, total) {
    // Update total display
    updateTotalDisplay(total);
}

function updateTotalDisplay(total) {
    const totalElement = document.getElementById('cart-total-amount');
    if (totalElement) {
        totalElement.textContent = total.toFixed(2);
    }
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 4px;
        color: white;
        z-index: 1001;
        background-color: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}
