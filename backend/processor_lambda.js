const { DynamoDBClient, PutItemCommand } = require("@aws-sdk/client-dynamodb");
const { marshall } = require("@aws-sdk/util-dynamodb");
const crypto = require("crypto");

const client = new DynamoDBClient({ region: "us-east-1" }); // Change region if needed
const TABLE_NAME = "Orders";

exports.handler = async (event) => {
    console.log("Processing SQS Batch...", JSON.stringify(event, null, 2));

    for (const record of event.Records) {
        try {
            // Parse SQS Body
            const body = JSON.parse(record.body);
            console.log(`Processing Order for Product: ${body.productId}`);

            // Validation
            if (!validateOrder(body)) {
                console.error("Invalid Order Data:", body);
                // In a real system, you might send this to a Dead Letter Queue (DLQ)
                continue;
            }

            // Create Order Item
            const orderId = crypto.randomUUID();
            const timestamp = new Date().toISOString();

            const orderItem = {
                OrderID: orderId,
                ProductID: body.productId,
                Quantity: body.quantity,
                CustomerEmail: body.customerEmail,
                TotalPrice: body.totalPrice,
                Timestamp: timestamp,
                Status: 'PENDING'
            };

            // Store in DynamoDB
            const command = new PutItemCommand({
                TableName: TABLE_NAME,
                Item: marshall(orderItem)
            });

            await client.send(command);
            console.log(`Order ${orderId} successfully stored.`);

        } catch (error) {
            console.error("Error processing record:", error);
            // Throwing error here will cause SQS to retry (depending on visibility timeout configuration)
            // For this demo, we log and continue to process other records in batch
        }
    }

    return { statusCode: 200, body: "Batch Processed" };
};

/**
 * Validates the incoming order payload
 * @param {Object} order 
 * @returns {boolean}
 */
function validateOrder(order) {
    if (!order.productId || typeof order.productId !== 'string') return false;
    if (!order.quantity || order.quantity <= 0) return false;
    if (!order.customerEmail || !order.customerEmail.includes('@')) return false;
    // Optional: check price validity
    return true;
}
