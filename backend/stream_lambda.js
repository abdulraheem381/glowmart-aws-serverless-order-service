const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");
const { unmarshall } = require("@aws-sdk/util-dynamodb");

const snsClient = new SNSClient({ region: "us-east-1" }); // Change region if needed
const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN || "arn:aws:sns:us-east-1:123456789012:OrderNotifications";

exports.handler = async (event) => {
    console.log("Processing Stream Event...", JSON.stringify(event, null, 2));

    for (const record of event.Records) {
        try {
            // Only process new orders (INSERTs)
            if (record.eventName !== 'INSERT') {
                continue;
            }

            // Unmarshall DynamoDB JSON to standard Object
            const newImage = unmarshall(record.dynamodb.NewImage);
            console.log(`Processing New Order: ${newImage.OrderID}`);

            // Prepare SNS Message
            const message = {
                orderId: newImage.OrderID,
                product: newImage.ProductID,
                quantity: newImage.Quantity,
                total: newImage.TotalPrice,
                customer: newImage.CustomerEmail,
                status: 'CONFIRMED'
            };

            const params = {
                TopicArn: SNS_TOPIC_ARN,
                Message: JSON.stringify(message),
                Subject: `Order Confirmation: ${newImage.OrderID}`
            };

            // Publish to SNS
            const command = new PublishCommand(params);
            const snsResponse = await snsClient.send(command);

            console.log(`Notification sent for Order ${newImage.OrderID}. MessageId: ${snsResponse.MessageId}`);

        } catch (error) {
            console.error("Error processing stream record:", error);
            // In stream processing, errors can block the shard. 
            // Often best to send to DLQ or handle gracefully.
        }
    }

    return { statusCode: 200, body: "Stream Processed" };
};
