# GlowMart - Serverless E-Commerce Demo

A beautiful, static e-commerce application for cosmetics, powered by a robust AWS serverless backend.

## Architecture Overview

![Architecture Diagram](images/architecture.png)

1.  **Frontend (S3 + CloudFront)**: 
    - Static website (`index.html`, `styles.css`, `script.js`) hosted on S3.
    - Displays product catalog and allows users to "Add to Cart".
    - Simulates checkout by calling an API Gateway endpoint.

2.  **Order Ingestion (API Gateway + SQS)**:
    - **API Gateway**: Receives the POST request from the frontend.
    - **SQS (Simple Queue Service)**: Buffers the incoming orders for asynchronous processing.
    - *Note: To implement the pattern exactly as requested, you would configure API Gateway to send messages directly to SQS.*

3.  **Order Processing (Lambda 1)**:
    - **Trigger**: SQS Queue.
    - **Function**: `backend/processor_lambda.js`
    - **Logic**: Validates order payload (email, quantity), generates an Order ID, and writes to DynamoDB.

4.  **Data Storage (DynamoDB)**:
    - **Table**: `Orders`
    - **Partition Key**: `OrderID` (String)
    - **Stream**: Enabled (New Image)

5.  **Notifications (Lambda 2 + SNS)**:
    - **Trigger**: DynamoDB Stream (INSERT events).
    - **Function**: `backend/stream_lambda.js`
    - **Logic**: Reads the new order from the stream and publishes a confirmation message to an SNS Topic.
    - **SNS**: Sends email notifications to subscribers.


## Application Screenshots

Explore the visual journey of the GlowMart shopping experience:

### 1. Home Page
*Welcome to GlowMart - Where beauty meets elegance.*
![Home Page](images/home_page.png)

### 2. Shop Page
*Browse our exclusive collection of premium cosmetics.*
![Shop Page](images/shop_page.png)

### 3. Product Selection
*Add your favorite items to the cart with a seamless interface.*
![Product Selection](images/purchase_item.png)

### 4. Order Confirmation
*Receive instant confirmation for your purchase.*
![Order Confirmation](images/purchase_confirmation.png)

## Deployment Steps (Manual Console)

### 1. DynamoDB Table
1.  Go to DynamoDB Console -> **Create Table**.
2.  Table Name: `Orders`
3.  Partition Key: `OrderID` (String).
4.  After creation, go to **Exports and streams** tab -> **DynamoDB stream details**.
5.  Enable **Turn on** -> View type: **New image**.

### 2. SNS Topic
1.  Go to SNS Console -> **Create Topic** -> Standard.
2.  Name: `OrderNotifications`.
3.  Create subscription -> Protocol: Email -> Endpoint: `your-email@example.com`.
4.  Confirm the subscription from your email.
5.  Copy the **BS Topic ARN**.

### 3. SQS Queue
1.  Go to SQS Console -> **Create Queue**.
2.  Name: `OrderQueue`.
3.  Copy the **Queue URL** and **ARN**.

### 4. Lambda Functions
**Processor Lambda (`procesor_lambda.js`)**:
1.  Create Function (Node.js 18.x or 20.x).
2.  Name: `GlowMartProcessor`.
3.  Copy code from `backend/processor_lambda.js`.
4.  **Permissions**: Add execution role permissions for:
    - `sqs:ReceiveMessage`, `sqs:DeleteMessage`, `sqs:GetQueueAttributes` on `OrderQueue`.
    - `dynamodb:PutItem` on `Orders` table.
5.  **Trigger**: Add Trigger -> SQS -> Select `OrderQueue`.

**Stream Handler Lambda (`stream_lambda.js`)**:
1.  Create Function (Node.js 18.x or 20.x).
2.  Name: `GlowMartStreamHandler`.
3.  Copy code from `backend/stream_lambda.js`.
4.  **Environment Variables**: Add `SNS_TOPIC_ARN` with the value from Step 2.
5.  **Permissions**: Add execution role permissions for:
    - `dynamodb:GetRecords`, `dynamodb:GetShardIterator`, `dynamodb:DescribeStream`, `dynamodb:ListStreams` on `Orders` stream.
    - `sns:Publish` on `OrderNotifications` topic.
6.  **Trigger**: Add Trigger -> DynamoDB -> Select `Orders` table.

### 5. API Gateway (Rest API)
1.  Create **REST API**.
2.  Create Resource: `/order`.
3.  Create Method: `POST`.
4.  **Integration Type**: AWS Service.
    - Service: `SQS`.
    - HTTP Method: `POST`.
    - Action: `SendMessage`.
    - Execution Role: Create an IAM role that allows APIGateway to `sqs:SendMessage` to `OrderQueue` and paste its ARN here.
5.  **Deploy API**: Create a Stage (e.g., `prod`).
6.  Copy the **Invoke URL** (e.g., `https://xyz.execute-api.us-east-1.amazonaws.com/prod/order`).

### 6. Frontend Configuration
1.  Open `script.js`.
2.  Replace `const apiEndpoint = 'https://your-api-gateway-url.com/order';` with your actual API Gateway Invoke URL from Step 5.
3.  Upload `index.html`, `styles.css`, `script.js` to an S3 bucket enabled for static hosting.

## Local Development
- Install dependencies in `backend/`: `npm install`
- The frontend can be opened directly in a browser (e.g., VS Code Live Server).
