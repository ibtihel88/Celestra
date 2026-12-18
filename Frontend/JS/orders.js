document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.isLoggedIn()) {
        showToast('Please log in to view your orders', 'info');
        setTimeout(() => { window.location.href = 'login.html'; }, 1000);
        return;
    }

    const tableBody = document.getElementById('orders-table-body');
    const ordersContent = document.querySelector('.orders-content');
    if (!tableBody || !ordersContent) return;

    try {
        const orders = await OrderAPI.getOrders();
        renderOrders(Array.isArray(orders) ? orders : []);
    } catch (err) {
        ordersContent.innerHTML = `<div class="empty-orders-state"><p>${err.message || 'Failed to load orders.'}</p></div>`;
    }

    function renderOrders(orders) {
        if (orders.length === 0) {
            ordersContent.innerHTML = `
                <div class="empty-orders-state">
                    <p>You have not placed any orders yet.</p>
                    <a href="catalog.html" class="shop-now-btn">Start Shopping</a>
                </div>
            `;
            return;
        }

        tableBody.innerHTML = '';
        orders.forEach((order) => {
            const row = document.createElement('tr');
            const canCancel = ['CREATED', 'PAID'].includes(order.status);
            
            row.innerHTML = `
                <td>#${String(order.id || '').slice(0, 8).toUpperCase()}</td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
                <td class="price">${Number(order.total || 0).toLocaleString('fr-DZ')} DA</td>
                <td><span class="status status-${(order.status || 'PENDING').toLowerCase()}">${order.status || 'PENDING'}</span></td>
                <td>
                    ${canCancel ? `<button class="cancel-order-btn" data-id="${order.id}">Cancel</button>` : '-'}
                </td>
            `;
            tableBody.appendChild(row);
        });

        // Add event listeners for cancel buttons
        document.querySelectorAll('.cancel-order-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const orderId = e.target.getAttribute('data-id');
                if (confirm('Are you sure you want to cancel this order?')) {
                    try {
                        await OrderAPI.cancelOrder(orderId);
                        showToast('Order canceled successfully');
                        // Refresh the page or reload orders
                        const updatedOrders = await OrderAPI.getOrders();
                        renderOrders(Array.isArray(updatedOrders) ? updatedOrders : []);
                    } catch (err) {
                        showToast(err.message || 'Failed to cancel order', 'error');
                    }
                }
            });
        });
    }
});
