const db = new Dexie('ContactAgenda');
db.version(1).stores({
    contacts: '++id, name, phone, email'
});

const addContactBtn = document.getElementById('add-contact-btn');
const modal = document.getElementById('contact-modal');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancel-btn');
const contactForm = document.getElementById('contact-form');
const contactsList = document.getElementById('contacts-list');
const searchInput = document.getElementById('search');
const modalTitle = document.getElementById('modal-title');


addContactBtn.addEventListener('click', () => {
    contactForm.reset();
    document.getElementById('contact-id').value = '';
    modalTitle.textContent = 'Añadir Contacto';
    modal.style.display = 'flex';
});

closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

cancelBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});


window.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});


contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const id = document.getElementById('contact-id').value;
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    
    if (id) {
        
        await db.contacts.update(parseInt(id), {
            name, phone, email
        });
    } else {
        
        await db.contacts.add({
            name, phone, email
        });
    }
    
    modal.style.display = 'none';
    loadContacts();
});


async function loadContacts(searchTerm = '') {
    let contacts;
    if (searchTerm) {
        contacts = await db.contacts
            .where('name').startsWithIgnoreCase(searchTerm)
            .or('phone').startsWithIgnoreCase(searchTerm)
            .or('email').startsWithIgnoreCase(searchTerm)
            .toArray();
    } else {
        contacts = await db.contacts.toArray();
    }
    
    contactsList.innerHTML = '';
    
    if (contacts.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="4">
                <div class="empty-state">
                    ${searchTerm ? 'No se encontraron contactos' : 'No hay contactos en la agenda'}
                </div>
            </td>
        `;
        contactsList.appendChild(emptyRow);
        return;
    }
    
    contacts.forEach(contact => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${contact.name}</td>
            <td>${contact.phone || ''}</td>
            <td>${contact.email || ''}</td>
            <td>
                <button class="btn" onclick="editContact(${contact.id})">Editar</button>
                <button class="btn btn-delete" onclick="deleteContact(${contact.id})">Eliminar</button>
            </td>
        `;
        contactsList.appendChild(row);
    });
}


async function editContact(id) {
    const contact = await db.contacts.get(id);
    if (contact) {
        document.getElementById('contact-id').value = contact.id;
        document.getElementById('name').value = contact.name;
        document.getElementById('phone').value = contact.phone || '';
        document.getElementById('email').value = contact.email || '';
        
        modalTitle.textContent = 'Editar Contacto';
        modal.style.display = 'flex';
    }
}


async function deleteContact(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este contacto?')) {
        await db.contacts.delete(id);
        loadContacts();
    }
}


searchInput.addEventListener('input', () => {
    loadContacts(searchInput.value.trim());
});



if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
        .then(registration => {
            console.log('SW registered: ', registration);
        })
        .catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
        });
    });
}