document.addEventListener('DOMContentLoaded', () => {
    // Product Data
    const products = [
        {
            id: 'p_101',
            name: 'Velvet Rose Lipstick',
            price: 24.99,
            image: 'https://placehold.co/400x400/d63384/ffffff?text=Velvet+Rose'
        },
        {
            id: 'p_102',
            name: 'Luminous Foundation',
            price: 35.50,
            image: 'https://placehold.co/400x400/eebbc3/333333?text=Luminous+Glow'
        },
        {
            id: 'p_103',
            name: 'Midnight Mascara',
            price: 18.00,
            image: 'https://placehold.co/400x400/231942/ffffff?text=Midnight+Lash'
        },
        {
            id: 'p_104',
            name: 'Golden Hour Highlighter',
            price: 28.75,
            image: 'https://placehold.co/400x400/ffd700/333333?text=Golden+Hour'
        }
    ];

    const productGrid = document.getElementById('product-grid');
    const modalOverlay = document.getElementById('modal-overlay');
    const cartModal = document.getElementById('cart-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const checkoutForm = document.getElementById('checkout-form');
    const cartItemsDisplay = document.getElementById('cart-items-display');
    const cartTotalDisplay = document.getElementById('cart-total');
    const cartCountBadge = document.querySelector('.cart-count');

    let currentProduct = null;

    // Render Products
    function renderProducts() {
        productGrid.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                    <button class="add-to-cart-btn" onclick="openCart('${product.id}')">Add to Cart</button>
                </div>
            </div>
        `).join('');
    }

    // Expose openCart to window so HTML onclick works
    window.openCart = (productId) => {
        currentProduct = products.find(p => p.id === productId);
        if (!currentProduct) return;

        // Populate Modal
        cartItemsDisplay.innerHTML = `
            <div class="cart-item-preview">
                <img src="${currentProduct.image}" alt="${currentProduct.name}">
                <div>
                    <h4>${currentProduct.name}</h4>
                    <p>$${currentProduct.price.toFixed(2)} x 1</p>
                </div>
            </div>
        `;
        cartTotalDisplay.textContent = `$${currentProduct.price.toFixed(2)}`;

        // Show Modal
        modalOverlay.style.display = 'block';
        cartModal.style.display = 'block';
    };

    function closeCart() {
        modalOverlay.style.display = 'none';
        cartModal.style.display = 'none';
        checkoutForm.reset();
        currentProduct = null;
    }

    // Event Listeners for Modal
    closeModalBtn.addEventListener('click', closeCart);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeCart();
    });

    // Checkout Form Handler
    checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!currentProduct) return;

        const email = document.getElementById('email').value;
        const submitBtn = document.querySelector('.checkout-btn');
        
        // Simple Validation
        if (!email || !email.includes('@')) {
            alert('Please enter a valid email address.');
            return;
        }

        // Construct Payload
        const orderData = {
            productId: currentProduct.id,
            quantity: 1,
            customerEmail: email,
            totalPrice: currentProduct.price
        };

        // Loading State
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;

        try {
            // Placeholder API Gateway URL - USER MUST REPLACE THIS
            const apiEndpoint = 'https://your-api-gateway-url.com/order'; 

            console.log('Sending Order:', orderData);

            // Simulate API Call (Since URL is placeholder, we catch the likely error or log success if mocked)
            // In a real scenario, fetch would be:
            /*
            const response = await fetch(apiEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            */
           
            // Simulating a delay and success for Demo purposes
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Allow user to see what happened in console
            console.log(`Mock POST to ${apiEndpoint} successful.`);
            
            // Success Feedback
            alert(`Thank you, glamazon! Your order for ${currentProduct.name} has been placed.\nConfirmation sent to ${email}.`);
            
            // Update UI (Simulated Cart Count)
            cartCountBadge.textContent = parseInt(cartCountBadge.textContent) + 1;
            
            closeCart();

        } catch (error) {
            console.error('Order Error:', error);
            alert('Something went wrong with your order. Please try again.');
        } finally {
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        }
    });

    // Initialize
    renderProducts();
});
