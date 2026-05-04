export default async function handler(request, response) {
    // Vercel Edge/Serverless function for KV
    // Set CORS headers for local development testing
    response.setHeader('Access-Control-Allow-Credentials', true);
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    response.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (request.method === 'OPTIONS') {
        response.status(200).end();
        return;
    }

    const KV_REST_API_URL = process.env.KV_REST_API_URL;
    const KV_REST_API_TOKEN = process.env.KV_REST_API_TOKEN;

    // Fallback if Vercel KV is not configured yet
    if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
        return response.status(200).json({ 
            totalUploaded: 0, 
            totalMerged: 0, 
            message: "KV not configured. Using local fallback on frontend." 
        });
    }

    try {
        if (request.method === 'POST') {
            const { filesUploaded, filesMerged } = request.body || {};
            let updatedUploaded = 0;
            let updatedMerged = 0;

            if (filesUploaded) {
                // Increment uploaded counter
                const resUp = await fetch(`${KV_REST_API_URL}/INCRBY/total_files_uploaded/${filesUploaded}`, {
                    headers: { Authorization: `Bearer ${KV_REST_API_TOKEN}` }
                });
                const dataUp = await resUp.json();
                updatedUploaded = dataUp.result;
            }

            if (filesMerged) {
                // Increment merged counter
                const resMerge = await fetch(`${KV_REST_API_URL}/INCRBY/total_files_merged/${filesMerged}`, {
                    headers: { Authorization: `Bearer ${KV_REST_API_TOKEN}` }
                });
                const dataMerge = await resMerge.json();
                updatedMerged = dataMerge.result;
            }

            return response.status(200).json({ totalUploaded: updatedUploaded, totalMerged: updatedMerged });

        } else if (request.method === 'GET') {
            // Read counters
            const resUp = await fetch(`${KV_REST_API_URL}/GET/total_files_uploaded`, {
                headers: { Authorization: `Bearer ${KV_REST_API_TOKEN}` }
            });
            const dataUp = await resUp.json();
            
            const resMerge = await fetch(`${KV_REST_API_URL}/GET/total_files_merged`, {
                headers: { Authorization: `Bearer ${KV_REST_API_TOKEN}` }
            });
            const dataMerge = await resMerge.json();

            return response.status(200).json({ 
                totalUploaded: parseInt(dataUp.result || 0), 
                totalMerged: parseInt(dataMerge.result || 0) 
            });
        } else {
            return response.status(405).json({ error: 'Method not allowed' });
        }
    } catch (error) {
        console.error('KV Error:', error);
        return response.status(500).json({ error: 'Internal Server Error' });
    }
}
