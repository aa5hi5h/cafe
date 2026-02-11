// app/api/contact/route.ts
import { NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import { z } from "zod"

// Initialize Resend with your API key
const resend = new Resend(process.env.RESEND_API_KEY)

// Validation schema for the contact form
const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pinCode: z.string().min(6, "Valid pin code is required"),
  budget: z.string().min(1, "Budget is required"),
  message: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate the request body
    const validatedData = contactFormSchema.parse(body)

    // Send email to admin using Resend
    const { data, error } = await resend.emails.send({
      from: "Karunaada Cafe <onboarding@resend.dev>", // Replace with your verified domain
      to: ["karunaadacafe@gmail.com"], // Admin email
      subject: `New Franchise Inquiry from ${validatedData.name}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>New Franchise Inquiry</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background-color: #da2a1c; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">New Franchise Inquiry</h1>
            </div>
            
            <div style="background-color: #f5f5f5; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #da2a1c; margin-top: 0;">Contact Details</h2>
              
              <table style="width: 100%; border-collapse: collapse;">
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold; width: 40%;">Name:</td>
                  <td style="padding: 12px 0;">${validatedData.name}</td>
                </tr>
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold;">Phone:</td>
                  <td style="padding: 12px 0;"><a href="tel:${validatedData.phone}" style="color: #da2a1c; text-decoration: none;">${validatedData.phone}</a></td>
                </tr>
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold;">Email:</td>
                  <td style="padding: 12px 0;"><a href="mailto:${validatedData.email}" style="color: #da2a1c; text-decoration: none;">${validatedData.email}</a></td>
                </tr>
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold;">City:</td>
                  <td style="padding: 12px 0;">${validatedData.city}</td>
                </tr>
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold;">State:</td>
                  <td style="padding: 12px 0;">${validatedData.state}</td>
                </tr>
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold;">Pin Code:</td>
                  <td style="padding: 12px 0;">${validatedData.pinCode}</td>
                </tr>
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 12px 0; font-weight: bold;">Budget:</td>
                  <td style="padding: 12px 0;"><span style="background-color: #da2a1c; color: white; padding: 4px 12px; border-radius: 5px; font-weight: bold;">${validatedData.budget}</span></td>
                </tr>
              </table>
              
              ${
                validatedData.message
                  ? `
              <div style="margin-top: 20px;">
                <h3 style="color: #da2a1c; margin-bottom: 10px;">Message:</h3>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #da2a1c;">
                  ${validatedData.message}
                </div>
              </div>
              `
                  : ""
              }
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #ddd; text-align: center; color: #666; font-size: 14px;">
                <p>This inquiry was submitted through the Karunaada Cafe website.</p>
                <p style="margin: 5px 0;">Please respond within 24 hours for best results.</p>
              </div>
            </div>
            
            <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
              <p>© ${new Date().getFullYear()} Karunaada Cafe. All rights reserved.</p>
            </div>
          </body>
        </html>
      `,
    })

    if (error) {
      console.error("Error sending email:", error)
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: "Form submitted successfully",
        emailId: data?.id,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Error processing contact form:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid form data", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}