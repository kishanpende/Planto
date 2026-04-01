const PDFDocument = require("pdfkit")
const fs = require("fs")
const path = require("path")
const { v4: uuidv4 } = require("uuid")

/**
 * Generate a PDF receipt for an order
 * @param {Object} order - Order object
 * @returns {Promise<string>} URL of the generated PDF
 */
exports.generateReceipt = async (order) => {
  return new Promise((resolve, reject) => {
    try {
      // Create a unique filename
      const filename = `receipt-${order._id}-${uuidv4()}.pdf`
      const filePath = path.join(__dirname, "../public/receipts", filename)

      // Ensure directory exists
      const dir = path.dirname(filePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }

      // Create PDF document
      const doc = new PDFDocument({ margin: 50 })

      // Pipe output to file
      const stream = fs.createWriteStream(filePath)
      doc.pipe(stream)

      // Add content to PDF

      // Header
      doc.fontSize(25).text("ARVeda", { align: "center" })
      doc.fontSize(15).text("Order Receipt", { align: "center" })
      doc.moveDown()

      // Order info
      doc.fontSize(12).text(`Order ID: ${order._id}`)
      doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`)
      doc.text(`Payment Method: ${order.paymentMethod}`)
      doc.moveDown()

      // Customer info
      doc.fontSize(14).text("Customer Information")
      doc.fontSize(12).text(`Name: ${order.user.name}`)
      doc.text(`Email: ${order.user.email}`)
      doc.moveDown()

      // Shipping address
      doc.fontSize(14).text("Shipping Address")
      doc.fontSize(12).text(`Address: ${order.shippingAddress.address}`)
      doc.text(`City: ${order.shippingAddress.city}`)
      doc.text(`Postal Code: ${order.shippingAddress.postalCode}`)
      doc.text(`Country: ${order.shippingAddress.country}`)
      doc.moveDown()

      // Order items
      doc.fontSize(14).text("Order Items")
      doc.moveDown()

      // Table header
      const tableTop = doc.y
      const itemX = 50
      const quantityX = 300
      const priceX = 400
      const amountX = 500

      doc.fontSize(12).text("Item", itemX, tableTop)
      doc.text("Qty", quantityX, tableTop)
      doc.text("Price", priceX, tableTop)
      doc.text("Amount", amountX, tableTop)

      // Draw line
      doc
        .moveTo(50, tableTop + 20)
        .lineTo(550, tableTop + 20)
        .stroke()

      // Table rows
      let tableRow = tableTop + 30

      order.orderItems.forEach((item) => {
        doc.fontSize(12).text(item.name, itemX, tableRow)
        doc.text(item.quantity.toString(), quantityX, tableRow)
        doc.text(`$${item.price.toFixed(2)}`, priceX, tableRow)
        doc.text(`$${(item.price * item.quantity).toFixed(2)}`, amountX, tableRow)
        tableRow += 20
      })

      // Draw line
      doc.moveTo(50, tableRow).lineTo(550, tableRow).stroke()
      tableRow += 20

      // Totals
      doc.fontSize(12).text("Items Price:", 350, tableRow)
      doc.text(`$${order.itemsPrice.toFixed(2)}`, amountX, tableRow)
      tableRow += 20

      doc.text("Tax:", 350, tableRow)
      doc.text(`$${order.taxPrice.toFixed(2)}`, amountX, tableRow)
      tableRow += 20

      doc.text("Shipping:", 350, tableRow)
      doc.text(`$${order.shippingPrice.toFixed(2)}`, amountX, tableRow)
      tableRow += 20

      doc.fontSize(14).text("Total:", 350, tableRow)
      doc.text(`$${order.totalPrice.toFixed(2)}`, amountX, tableRow)

      // Estimated delivery
      doc.moveDown(2)
      doc.fontSize(12).text(`Estimated Delivery: ${new Date(order.estimatedDeliveryTime).toLocaleDateString()}`)

      // Footer
      doc.moveDown(2)
      doc.fontSize(10).text("Thank you for your purchase!", { align: "center" })
      doc.text("ARVeda - Reviving Ancient Ayurvedic Knowledge", { align: "center" })

      // Finalize PDF
      doc.end()

      // Wait for stream to finish
      stream.on("finish", () => {
        // In a real app, you would upload this to cloud storage
        // For now, we'll just return a local path
        const receiptUrl = `/receipts/${filename}`
        resolve(receiptUrl)
      })

      stream.on("error", (err) => {
        reject(err)
      })
    } catch (error) {
      reject(error)
    }
  })
}
