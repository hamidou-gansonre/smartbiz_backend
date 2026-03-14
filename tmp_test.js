const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const baseUrl = 'http://localhost:3000/api/users';

async function runTests() {
    try {
        console.log('--- SETUP: Creating Tenant ---');
        const tenant = await prisma.tenant.create({
            data: {
                name: 'Test Tenant',
                slug: 'test-tenant-' + Date.now(),
            }
        });
        console.log('Tenant created:', tenant.id);

        console.log('\n--- 1. CREATE USER ---');
        const createRes = await fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'test' + Date.now() + '@example.com',
                password: 'Password1',
                name: 'Test User',
                tenantId: tenant.id
            })
        });

        const createData = await createRes.json();
        console.log('Status:', createRes.status);
        console.log('Response:', createData);

        if (createRes.status !== 201 && createRes.status !== 200) {
            console.log('Create failed, stopping tests.');
            return;
        }

        const userId = createData.id || createData.data?.id;

        if (!userId) {
            console.log('No user ID returned. Cannot proceed.');
            return;
        }

        console.log('\n--- 2. GET USER ---');
        const getRes = await fetch(baseUrl + '/' + userId);
        console.log('Status:', getRes.status);
        console.log('Response:', await getRes.json());

        console.log('\n--- 3. GET USERS BY TENANT (with Pagination) ---');
        const listRes = await fetch(baseUrl + '/tenant/' + tenant.id + '?page=1&limit=10');
        console.log('Status:', listRes.status);
        console.log('Response:', await listRes.json());

        console.log('\n--- 4. UPDATE USER ---');
        const updateRes = await fetch(baseUrl + '/' + userId, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Updated Test User'
            })
        });
        console.log('Status:', updateRes.status);
        console.log('Response:', await updateRes.json());

        console.log('\n--- 5. ADD AI CREDITS ---');
        const aiRes = await fetch(baseUrl + '/' + userId + '/ai-credits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                amount: 50
            })
        });
        console.log('Status:', aiRes.status);
        console.log('Response:', await aiRes.json());

        console.log('\n--- 6. SOFT DELETE USER ---');
        const softDelRes = await fetch(baseUrl + '/soft/' + userId, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        console.log('Status:', softDelRes.status);
        console.log('Response:', await softDelRes.json());

        console.log('\n--- 7. RESTORE USER ---');
        const restoreRes = await fetch(baseUrl + '/restore/' + userId, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' }
        });
        console.log('Status:', restoreRes.status);
        console.log('Response:', await restoreRes.json());

        console.log('\n--- 8. HARD DELETE USER ---');
        const deleteRes = await fetch(baseUrl + '/' + userId, {
            method: 'DELETE'
        });
        console.log('Status:', deleteRes.status);
        try {
            console.log('Response:', await deleteRes.json());
        } catch (e) {
            try {
                console.log('Response text:', await deleteRes.text());
            } catch (e2) {
                console.log('Response could not be parsed as JSON or Text');
            }
        }

        console.log('\n--- CLEANUP: Deleting Tenant ---');
        await prisma.tenant.delete({
            where: { id: tenant.id }
        });
        console.log('Tenant deleted.');

    } catch (error) {
        console.error('Test script error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

runTests();
