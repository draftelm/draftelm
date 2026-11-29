import Foundation
import CoreGraphics
import ImageIO
import PDFKit

let input = URL(fileURLWithPath: CommandLine.arguments[1])
let output = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
guard let pdf = CGPDFDocument(input as CFURL) else { fatalError("PDF cannot be opened") }
var pages: [[String: Any]] = []
for number in 1...pdf.numberOfPages {
    guard let page = pdf.page(at: number) else { fatalError("Missing page") }
    let box = page.getBoxRect(.mediaBox), scale: CGFloat = 2
    let width = Int(ceil(box.width * scale)), height = Int(ceil(box.height * scale))
    guard let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { fatalError("Bitmap allocation failed") }
    ctx.setFillColor(CGColor(gray: 1, alpha: 1)); ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))
    ctx.scaleBy(x: scale, y: scale); ctx.drawPDFPage(page)
    guard let image = ctx.makeImage(), let dest = CGImageDestinationCreateWithURL(output.appendingPathComponent("page-\(number).png") as CFURL, "public.png" as CFString, 1, nil) else { fatalError("PNG creation failed") }
    CGImageDestinationAddImage(dest, image, nil); if !CGImageDestinationFinalize(dest) { fatalError("PNG export failed") }
    pages.append(["page": number, "widthPt": box.width, "heightPt": box.height, "widthPx": width, "heightPx": height, "dpi": 144])
}
if let text = PDFDocument(url: input)?.string { try text.write(to: output.appendingPathComponent("extracted-text.txt"), atomically: true, encoding: .utf8) }
let data = try JSONSerialization.data(withJSONObject: ["renderer": "macOS CoreGraphics CGPDFDocument / PDFKit", "pages": pages], options: [.prettyPrinted, .sortedKeys])
try data.write(to: output.appendingPathComponent("render.json"))
print("Rendered \(pdf.numberOfPages) real PDF pages at 144 dpi")
// A contact sheet is for navigation; full 144 dpi pages remain authoritative.
let columns = 3, cellWidth = 600, cellHeight = 440
let rows = Int(ceil(Double(pdf.numberOfPages) / Double(columns)))
let contactWidth = columns * cellWidth, contactHeight = rows * cellHeight
if let contact = CGContext(data: nil, width: contactWidth, height: contactHeight, bitsPerComponent: 8, bytesPerRow: contactWidth * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) {
    contact.setFillColor(CGColor(gray: 0.90, alpha: 1)); contact.fill(CGRect(x: 0, y: 0, width: contactWidth, height: contactHeight))
    for number in 1...pdf.numberOfPages {
        guard let page = pdf.page(at: number) else { continue }
        let box = page.getBoxRect(.mediaBox)
        let factor = min(CGFloat(cellWidth - 16) / box.width, CGFloat(cellHeight - 16) / box.height)
        let x = CGFloat((number - 1) % columns * cellWidth + 8)
        let y = CGFloat(contactHeight - ((number - 1) / columns + 1) * cellHeight + 8)
        contact.saveGState(); contact.translateBy(x: x, y: y); contact.scaleBy(x: factor, y: factor)
        contact.setFillColor(CGColor(gray: 1, alpha: 1)); contact.fill(box); contact.drawPDFPage(page); contact.restoreGState()
    }
    if let bitmap = contact.makeImage(), let dest = CGImageDestinationCreateWithURL(output.appendingPathComponent("contact.png") as CFURL, "public.png" as CFString, 1, nil) {
        CGImageDestinationAddImage(dest, bitmap, nil); CGImageDestinationFinalize(dest)
    }
}
