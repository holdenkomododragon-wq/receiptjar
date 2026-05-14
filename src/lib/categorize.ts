const CATEGORY_RULES: Record<string, string[]> = {
  transport: [
    'uber', 'lyft', 'taxi', 'cab', 'metro', 'subway', 'bus', 'train',
    'amtrak', 'greyhound', 'parking', 'toll', 'gas station', 'shell',
    'chevron', 'bp', 'exxon', 'mobil', 'waze', 'grab', 'bolt',
  ],
  food: [
    'restaurant', 'cafe', 'coffee', 'starbucks', 'mcdonalds', 'burger',
    'pizza', 'sushi', 'diner', 'bakery', 'doordash', 'grubhub',
    'ubereats', 'postmates', 'chipotle', 'subway', 'wendys', 'taco',
    'dunkin', 'panera', 'chick-fil-a', 'dominos', 'panda express',
    'kfc', 'popeyes', 'five guys', 'shake shack', 'sweetgreen',
    'lunch', 'dinner', 'breakfast', 'brunch', 'groceries', 'whole foods',
    'trader joe', 'kroger', 'safeway', 'walmart grocery', 'aldi',
  ],
  supplies: [
    'amazon', 'office depot', 'staples', 'best buy', 'walmart',
    'target', 'costco', 'home depot', 'lowes', 'ikea', 'paper',
    'ink', 'toner', 'printer', 'pen', 'notebook', 'binder',
  ],
  software: [
    'github', 'gitlab', 'aws', 'azure', 'google cloud', 'heroku',
    'vercel', 'netlify', 'figma', 'sketch', 'adobe', 'notion',
    'slack', 'zoom', 'microsoft', 'dropbox', 'jira', 'confluence',
    'atlassian', 'canva', 'hubspot', 'salesforce', 'mailchimp',
    'stripe', 'twilio', 'openai', 'anthropic', 'digital ocean',
    'cloudflare', 'godaddy', 'namecheap', 'domain', 'hosting',
    'subscription', 'saas', 'license', 'app store', 'play store',
  ],
  utilities: [
    'electric', 'water', 'gas', 'internet', 'wifi', 'phone',
    'mobile', 'at&t', 'verizon', 't-mobile', 'comcast', 'spectrum',
    'cox', 'utility', 'pg&e', 'con edison', 'duke energy',
  ],
  equipment: [
    'apple', 'dell', 'lenovo', 'hp', 'logitech', 'samsung',
    'monitor', 'keyboard', 'mouse', 'headset', 'webcam', 'laptop',
    'computer', 'tablet', 'ipad', 'macbook', 'charger', 'cable',
    'adapter', 'hard drive', 'ssd', 'ram', 'microphone', 'camera',
  ],
  travel: [
    'hotel', 'airbnb', 'booking.com', 'expedia', 'marriott',
    'hilton', 'hyatt', 'airline', 'flight', 'delta', 'united',
    'american airlines', 'southwest', 'jetblue', 'spirit',
    'airport', 'rental car', 'hertz', 'enterprise', 'avis',
    'luggage', 'passport', 'visa', 'travel insurance',
  ],
  entertainment: [
    'netflix', 'spotify', 'hulu', 'disney', 'hbo', 'youtube',
    'apple tv', 'paramount', 'peacock', 'audible', 'kindle',
    'movie', 'theater', 'concert', 'ticket', 'event', 'game',
    'steam', 'playstation', 'xbox', 'nintendo', 'twitch',
  ],
  healthcare: [
    'pharmacy', 'cvs', 'walgreens', 'hospital', 'clinic', 'doctor',
    'dentist', 'optometrist', 'therapy', 'prescription', 'medicine',
    'medical', 'health', 'insurance', 'copay', 'lab', 'urgent care',
  ],
}

export function suggestCategory(vendor: string, description: string): string {
  const text = `${vendor} ${description}`.toLowerCase()

  for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return category
      }
    }
  }

  return 'other'
}
