import Link from 'next/link'
import { Receipt, Upload, BarChart3, FileDown, ArrowRight } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Receipt className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">ReceiptJar</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-4 py-24 text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Track receipts.
            <br />
            <span className="text-primary">Simplify expenses.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
            Upload receipts, organize expenses by category, and export reports.
            Built for freelancers, contractors, and small businesses.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 px-6 py-3 text-base font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        <section className="max-w-6xl mx-auto px-4 pb-24">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Upload className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Upload Receipts</h3>
              <p className="text-sm text-muted-foreground">
                Upload images or PDFs of your receipts and invoices. Supports JPG, PNG, and PDF formats.
              </p>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Track Spending</h3>
              <p className="text-sm text-muted-foreground">
                View your spending by category and month with visual charts. Know where your money goes.
              </p>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <FileDown className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Export Reports</h3>
              <p className="text-sm text-muted-foreground">
                Export your expense data to CSV or generate PDF reports for tax time or client billing.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} ReceiptJar. All rights reserved.</p>
      </footer>
    </div>
  )
}
