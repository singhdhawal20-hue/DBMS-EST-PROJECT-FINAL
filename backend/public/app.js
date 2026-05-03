document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    const navLinks = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.content-section');
    const sectionTitle = document.getElementById('section-title');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const section = link.getAttribute('data-section');
            
            // Update Nav
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Update Sections
            sections.forEach(s => s.style.display = 'none');
            document.getElementById(`${section}-section`).style.display = 'block';

            // Update Title
            sectionTitle.textContent = link.textContent.trim();

            // Load Section Data
            loadSectionData(section);
        });
    });

    // Initial Load
    loadDashboard();

    // Form Submissions
    setupFormSubmissions();
});

function loadSectionData(section) {
    switch(section) {
        case 'dashboard': loadDashboard(); break;
        case 'products': loadProducts(); break;
        case 'suppliers': loadSuppliers(); break;
        case 'purchases': loadPurchases(); break;
        case 'sales': loadSales(); break;
        case 'discounts': loadDiscounts(); break;
        case 'reports': loadLowStock(); break;
    }
}

// Modals
function openModal(id) {
    document.getElementById(id).style.display = 'block';
    if (id === 'purchaseModal' || id === 'saleModal' || id === 'discountModal') {
        populateDropdowns();
    }
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

async function populateDropdowns() {
    try {
        const [products, suppliers] = await Promise.all([
            fetch('/api/products').then(res => res.json()),
            fetch('/api/suppliers').then(res => res.json())
        ]);

        const p_selects = ['pur_product', 'sale_product', 'disc_product'];
        const s_selects = ['pur_supplier', 'disc_supplier'];

        p_selects.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.innerHTML = '<option value="">Select Product</option>' + 
                    products.map(p => `<option value="${p.Product_ID}">${p.Product_Name}</option>`).join('');
            }
        });

        s_selects.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.innerHTML = '<option value="">Select Supplier</option>' + 
                    suppliers.map(s => `<option value="${s.Supplier_ID}">${s.Supplier_Name}</option>`).join('');
            }
        });
    } catch (err) { console.error('Error populating dropdowns:', err); }
}

// Dashboard
async function loadDashboard() {
    try {
        const stats = await fetch('/api/dashboard').then(res => res.json());
        document.getElementById('stat-products').textContent = stats.totalProducts;
        document.getElementById('stat-suppliers').textContent = stats.totalSuppliers;
        document.getElementById('stat-revenue').textContent = `$${parseFloat(stats.totalRevenue).toLocaleString()}`;
        document.getElementById('stat-low-stock').textContent = stats.lowStockItems;

        const logs = await fetch('/api/audit').then(res => res.json());
        const tbody = document.querySelector('#recent-audit-table tbody');
        tbody.innerHTML = logs.slice(0, 10).map(log => `
            <tr>
                <td><span class="badge ${log.Action.toLowerCase()}">${log.Action}</span></td>
                <td>${log.Details}</td>
                <td>${new Date(log.Timestamp).toLocaleString()}</td>
            </tr>
        `).join('');
    } catch (err) { console.error('Dashboard Load Error:', err); }
}

// Products
async function loadProducts() {
    try {
        const products = await fetch('/api/products').then(res => res.json());
        const tbody = document.querySelector('#products-table tbody');
        tbody.innerHTML = products.map(p => `
            <tr>
                <td>${p.Product_ID}</td>
                <td>${p.Product_Name}</td>
                <td>$${p.Unit_Price}</td>
                <td>${p.Stock_Quantity}</td>
                <td>${p.Reorder_Level}</td>
            </tr>
        `).join('');
    } catch (err) { console.error('Products Load Error:', err); }
}

// Suppliers
async function loadSuppliers() {
    try {
        const suppliers = await fetch('/api/suppliers').then(res => res.json());
        const tbody = document.querySelector('#suppliers-table tbody');
        tbody.innerHTML = suppliers.map(s => `
            <tr>
                <td>${s.Supplier_ID}</td>
                <td>${s.Supplier_Name}</td>
                <td>${s.Contact_Person || '-'}</td>
                <td>${s.Phone || '-'}</td>
                <td>${s.Email || '-'}</td>
                <td>
                    <button class="btn-primary btn-small" onclick="viewCatalog(${s.Supplier_ID}, '${s.Supplier_Name}')">
                        View Catalog
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) { console.error('Suppliers Load Error:', err); }
}

let currentSupplierId = null;
let currentSupplierName = '';

async function viewCatalog(supplierId, supplierName) {
    try {
        currentSupplierId = supplierId;
        currentSupplierName = supplierName;
        document.getElementById('catalog-supplier-name').textContent = `Catalog: ${supplierName}`;
        const data = await fetch(`/api/suppliers/${supplierId}/catalog`).then(res => res.json());
        const tbody = document.querySelector('#supplier-catalog-table tbody');
        
        tbody.innerHTML = data.map(item => `
            <tr>
                <td>${item.Product_Name}</td>
                <td>$${item.Base_Price}</td>
                <td>
                    $${item.Current_Price}
                    ${item.Is_Discounted ? `<span class="discount-tag">(${item.Discount_Percentage}% OFF)</span>` : ''}
                </td>
                <td style="${item.Supplier_Stock < 10 ? 'color: red; font-weight: bold;' : ''}">
                    ${item.Supplier_Stock}
                </td>
                <td>
                    ${item.Supplier_Stock > 0 ? 
                        '<span class="badge insert">In Stock</span>' : 
                        '<span class="badge low_stock">Out of Stock</span>'}
                </td>
            </tr>
        `).join('');
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No products in catalog</td></tr>';
        }
        
        openModal('supplierCatalogModal');
    } catch (err) { console.error('Catalog Load Error:', err); }
}

async function openAddToCatalogModal() {
    try {
        const products = await fetch('/api/products').then(res => res.json());
        const select = document.getElementById('cat_product');
        select.innerHTML = '<option value="">Select Product</option>' + 
            products.map(p => `<option value="${p.Product_ID}">${p.Product_Name}</option>`).join('');
        
        openModal('addToCatalogModal');
    } catch (err) { console.error('Error loading products for catalog:', err); }
}

// Purchases
async function loadPurchases() {
    try {
        const data = await fetch('/api/purchases').then(res => res.json());
        const tbody = document.querySelector('#purchases-table tbody');
        tbody.innerHTML = data.map(p => `
            <tr>
                <td>${p.Purchase_ID}</td>
                <td>${p.Product_Name}</td>
                <td>${p.Supplier_Name}</td>
                <td>${p.Quantity}</td>
                <td>$${p.Unit_Cost}</td>
                <td>$${p.Total_Amount}</td>
                <td>${new Date(p.Purchase_Date).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) { console.error('Purchases Load Error:', err); }
}

// Sales
async function loadSales() {
    try {
        const data = await fetch('/api/sales').then(res => res.json());
        const tbody = document.querySelector('#sales-table tbody');
        tbody.innerHTML = data.map(s => `
            <tr>
                <td>${s.Sale_ID}</td>
                <td>${s.Product_Name}</td>
                <td>${s.Customer_Name}</td>
                <td>${s.Quantity}</td>
                <td>$${s.Unit_Price}</td>
                <td>$${s.Total_Amount}</td>
                <td>${new Date(s.Sale_Date).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) { console.error('Sales Load Error:', err); }
}

// Discounts
async function loadDiscounts() {
    try {
        const data = await fetch('/api/discounts').then(res => res.json());
        const tbody = document.querySelector('#discounts-table tbody');
        tbody.innerHTML = data.map(d => `
            <tr>
                <td>${d.Discount_ID}</td>
                <td>${d.Product_Name}</td>
                <td>${d.Supplier_Name}</td>
                <td>${d.Discount_Percentage}%</td>
                <td>${new Date(d.Start_Date).toLocaleDateString()}</td>
                <td>${new Date(d.End_Date).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) { console.error('Discounts Load Error:', err); }
}

// Low Stock Report
async function loadLowStock() {
    try {
        const data = await fetch('/api/low-stock').then(res => res.json());
        const tbody = document.querySelector('#low-stock-table tbody');
        tbody.innerHTML = data.map(p => `
            <tr>
                <td>${p.Product_ID}</td>
                <td>${p.Product_Name}</td>
                <td style="color:red; font-weight:bold;">${p.Stock_Quantity}</td>
                <td>${p.Reorder_Level}</td>
            </tr>
        `).join('');
    } catch (err) { console.error('Low Stock Load Error:', err); }
}

// Form Handlers
function setupFormSubmissions() {
    // Product Form
    document.getElementById('productForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            product_name: document.getElementById('p_name').value,
            description: document.getElementById('p_desc').value,
            unit_price: document.getElementById('p_price').value,
            reorder_level: document.getElementById('p_reorder').value
        };
        await postData('/api/products', data, 'productModal', 'products');
    });

    // Supplier Form
    document.getElementById('supplierForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            supplier_name: document.getElementById('s_name').value,
            contact_person: document.getElementById('s_contact').value,
            phone: document.getElementById('s_phone').value,
            email: document.getElementById('s_email').value,
            address: document.getElementById('s_address').value
        };
        await postData('/api/suppliers', data, 'supplierModal', 'suppliers');
    });

    // Purchase Form
    document.getElementById('purchaseForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            product_id: document.getElementById('pur_product').value,
            supplier_id: document.getElementById('pur_supplier').value,
            quantity: document.getElementById('pur_qty').value,
            unit_cost: document.getElementById('pur_cost').value
        };
        await postData('/api/purchases', data, 'purchaseModal', 'purchases');
    });

    // Sale Form
    document.getElementById('saleForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            product_id: document.getElementById('sale_product').value,
            customer_name: document.getElementById('sale_customer').value,
            quantity: document.getElementById('sale_qty').value,
            unit_price: document.getElementById('sale_price').value
        };
        await postData('/api/sales', data, 'saleModal', 'sales');
    });

    // Discount Form
    document.getElementById('discountForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            product_id: document.getElementById('disc_product').value,
            supplier_id: document.getElementById('disc_supplier').value,
            discount_percentage: document.getElementById('disc_percent').value,
            start_date: document.getElementById('disc_start').value,
            end_date: document.getElementById('disc_end').value
        };
        await postData('/api/discounts', data, 'discountModal', 'discounts');
    });

    // Add to Catalog Form
    const catalogForm = document.getElementById('addToCatalogForm');
    if (catalogForm) {
        catalogForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                product_id: document.getElementById('cat_product').value,
                base_price: document.getElementById('cat_base_price').value,
                supplier_stock: document.getElementById('cat_stock').value
            };
            await postData(`/api/suppliers/${currentSupplierId}/catalog`, data, 'addToCatalogModal', 'none');
            // Refresh catalog view
            viewCatalog(currentSupplierId, currentSupplierName);
        });
    }
}

async function postData(url, data, modalId, section) {
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (res.ok) {
            alert(result.message);
            closeModal(modalId);
            if (section !== 'none') {
                loadSectionData(section);
            }
            if (section !== 'dashboard' && section !== 'none') loadDashboard();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (err) { alert('Request Failed: ' + err.message); }
}
