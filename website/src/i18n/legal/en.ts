/** Værdier fra config.ts, som teksterne indsætter. Priserne er allerede formateret til sproget. */
export interface LegalFacts {
  company: string
  email: string
  portal: string
  monthly: string
  yearly: string
  lifetime: string
  devices: number
  refundDays: number
}

/** Tekst med `- ` først bliver til et punkt på en liste. Links og emails bliver klikbare af sig selv. */
export const enLegal = (f: LegalFacts) => ({
  privacy: {
    title: 'Privacy policy',
    intro:
      'ScreenShield is made to keep things private. It doesn’t record your screen, and what is on it never leaves your computer through the app. This page explains the little data that is involved.',
    sections: {
      controller: {
        title: 'Who is responsible',
        body: [
          `${f.company} makes ScreenShield and is the data controller for the data described here. You’ll find our details at the bottom of this page. Write to ${f.email} with any question about your data.`
        ]
      },
      screen: {
        title: 'What’s on your screen',
        body: [
          'ScreenShield draws shields on top of your other windows. It doesn’t need to know what is underneath.',
          '- The app takes no screenshots and makes no recordings.',
          '- It doesn’t read or store the content behind your shields.',
          '- It sends no screen content to us or anyone else.',
          'Your meeting app does capture your screen when you share it. That is covered by the meeting app’s own privacy policy.'
        ]
      },
      local: {
        title: 'What is stored on your computer',
        body: [
          'The app saves its settings in local files on your computer. We can’t see them.',
          '- Settings: language, keyboard shortcut, shield style, color and text, and your Do Not Disturb choice.',
          '- If you use Pro: your license key, an activation ID, a generated device name, the license status and when it was last checked.',
          'The position of your shields isn’t saved. The app contains no analytics, ads or tracking.'
        ]
      },
      license: {
        title: 'License checks',
        body: [
          'The Free plan doesn’t contact any license server. If you use Pro, the app contacts Polar.sh when you activate or remove a device, and then about once a day to check that the license is valid.',
          'It sends your license key, the activation ID, our organization ID at Polar and, on activation, a generated name such as “ScreenShield macos 1a2b3c4d”. Your computer’s own name isn’t sent. As with any internet connection, Polar can also see your IP address.'
        ]
      },
      purchase: {
        title: 'When you buy Pro',
        body: [
          'Polar.sh (Polar Software, Inc.) sells the license as Merchant of Record. Polar takes your payment, handles tax and sends your receipt, and is itself the controller of the data you give at checkout. Read more at https://polar.sh/legal/privacy-policy.',
          'We can see your order at Polar, including your name, email address, country, what you bought and your license status. We use it to deliver your license, give support and handle refunds. We never receive your full card number.',
          'Polar may process data outside the EU/EEA, including in the United States and Canada. Its privacy policy describes how that data is protected.'
        ]
      },
      website: {
        title: 'This website and support',
        body: [
          'This site sets no cookies and uses no analytics. If you switch language, your choice is saved in your own browser. Fonts and images are served from the site itself.',
          'The company that hosts the site may briefly log technical data such as IP address, browser and time in order to run it securely.',
          'If you write to us, we receive your email address and what you choose to tell us. Please don’t send us sensitive information or screenshots with private content.'
        ]
      },
      basis: {
        title: 'Why we may use the data, and for how long',
        body: [
          '- Orders and licenses: to fulfil our agreement with you, and to meet legal requirements such as bookkeeping. We keep the data while your license is in use, and after that for as long as the law requires.',
          '- Support emails: our legitimate interest in helping you. We delete them when they’re no longer needed to handle your request or a legal claim.',
          '- Technical logs: our legitimate interest in keeping the site secure.',
          'We don’t sell your data and don’t use it for automated decisions about you.'
        ]
      },
      rights: {
        title: 'Your rights',
        body: [
          `You can ask to see, correct, delete or receive a copy of your data, and you can object to or ask us to limit how we use it. Write to ${f.email}. For data that Polar controls, you can also write to privacy@polar.sh.`,
          'You can complain to the data protection authority where you live. In Denmark that is Datatilsynet: https://www.datatilsynet.dk.'
        ]
      },
      changes: {
        title: 'Changes',
        body: [
          'If we change how we handle data, we’ll update this page and the date at the top before the change takes effect.'
        ]
      }
    }
  },
  terms: {
    title: 'Terms of service',
    intro:
      'These terms apply when you download and use ScreenShield. Please read the section about sharing your entire screen. It matters for whether your content is hidden.',
    sections: {
      agreement: {
        title: 'The agreement',
        body: [
          `ScreenShield is made by ${f.company}. By installing or using the app you accept these terms. If you don’t agree with them, don’t use the app.`,
          'When you buy Pro, Polar.sh is the seller and Merchant of Record. The purchase itself is also covered by Polar’s buyer terms: https://polar.sh/legal/checkout-buyer-terms.'
        ]
      },
      fullScreen: {
        title: 'Important: share your entire screen',
        body: [
          'Shields are separate windows on top of your apps. They only appear in the meeting when you share your entire screen. If you share a single window or a browser tab, the shields aren’t included, and everyone can see the content.',
          '- Meeting apps capture the screen in different ways. Make a test call before you rely on ScreenShield.',
          '- System blur doesn’t cover completely. Outlines and colors may be visible, and it can look different or be missing in the meeting. Use Solid or Pattern for confidential content.',
          '- Check that your shields are in the right place when you move windows, scroll or connect a display. A shield stays where you put it and doesn’t follow the content.',
          'You decide what you share. ScreenShield is an aid, not a guarantee that information can’t be seen.'
        ]
      },
      plans: {
        title: 'Free and Pro',
        body: [
          'Free costs nothing and includes one active shield in the standard style on one device. Pro includes unlimited shields, all shield styles and custom labels.',
          `- Pro Monthly: ${f.monthly} per month. Renews every month until you cancel.`,
          `- Pro Yearly: ${f.yearly} per year. Renews every year until you cancel.`,
          `- Pro Lifetime: ${f.lifetime}, paid once. Covers all 1.x versions, including updates and bug fixes. A future version 2 isn’t included.`,
          'The final price, including any tax, is shown at checkout before you pay.'
        ]
      },
      license: {
        title: 'Your license',
        body: [
          `You get a personal, non-exclusive right to use the app, at work or privately. One Pro license can be active on up to ${f.devices} of your devices at a time, in any mix of Mac and Windows. Remove a device in the app’s settings to free up its place.`,
          'The app checks a Pro license online. Without internet, Pro keeps working for up to 14 days after the last successful check.'
        ]
      },
      cancel: {
        title: 'Cancellation and refunds',
        body: [
          `You can cancel a subscription at any time in Polar’s customer portal: ${f.portal}. Pro then works until the end of the period you’ve paid for. After that the app returns to the Free plan.`,
          `You can get a full refund within ${f.refundDays} days of purchase. Our refund policy describes how.`
        ]
      },
      misuse: {
        title: 'What you may not do',
        body: [
          '- Share, resell, rent out or publish your license key.',
          '- Bypass the license check or the limits of your plan.',
          '- Copy, change or redistribute the app, except where the law gives you the right to.',
          '- Use the app for anything illegal, such as fraud, or to hide information you’re legally required to show.',
          'We may close a license that is misused in a serious way. Where it’s reasonable, we’ll write to you first so that you can put things right.'
        ]
      },
      liability: {
        title: 'Changes, faults and liability',
        body: [
          'We work to keep the app stable, but can’t promise that it’s free of faults or works with every meeting app, operating system or future update. Tell us if something doesn’t work.',
          'As far as the law allows, we aren’t liable for indirect losses, or for content becoming visible in a meeting or recording. Nothing in these terms limits liability that can’t be limited by law, or the rights you have as a consumer.'
        ]
      },
      law: {
        title: 'Updates to the terms and governing law',
        body: [
          'We may update these terms. The date at the top shows the latest version. Changes that make a paid license materially worse don’t apply to a period you’ve already paid for.',
          'Danish law applies. If you’re a consumer, you keep the protection given by mandatory rules in the country where you live.',
          `Questions? Write to ${f.email}.`
        ]
      }
    }
  },
  refunds: {
    title: 'Refund policy',
    intro: `If ScreenShield isn’t right for you, you can get all your money back within ${f.refundDays} days of purchase. You don’t have to give a reason.`,
    sections: {
      covered: {
        title: 'What is covered',
        body: [
          `The ${f.refundDays} days are counted from the day you buy Pro Monthly, Pro Yearly or Pro Lifetime. It doesn’t matter whether you’ve activated or used the license.`,
          'Automatic renewals aren’t covered by the guarantee. If you were charged for a renewal you didn’t want, write to us anyway, and we’ll look at it.',
          'The Free plan costs nothing, so you can try the app with your own meeting app before you buy.'
        ]
      },
      how: {
        title: 'How to get your money back',
        body: [
          `Write to ${f.email} within ${f.refundDays} days of purchase. Include:`,
          '- The email address you used when you bought.',
          '- The order number from your receipt, if you have it.',
          'Never send card details. We don’t need them.'
        ]
      },
      next: {
        title: 'What happens next',
        body: [
          'The refund goes through Polar.sh to the payment method you used, including any tax you paid. We start it no later than 14 days after we receive your message. How quickly the money appears depends on your bank.',
          'When you’re refunded, the Pro license is closed. The app returns to the Free plan, and you can keep using it. If you have a subscription, it’s stopped too.'
        ]
      },
      cancel: {
        title: 'How to cancel a subscription',
        body: [
          'You can cancel Pro Monthly and Pro Yearly yourself at any time:',
          `- Open Polar’s customer portal: ${f.portal}. You’ll also find a link in the emails from Polar about your purchase.`,
          '- Sign in with the email address you used when you bought.',
          '- Choose your subscription and cancel it.',
          'You keep Pro until the end of the period you’ve paid for, and you won’t be charged again. Cancelling doesn’t trigger a refund by itself. Deleting the app doesn’t cancel your subscription.',
          'Pro Lifetime is a one-time payment, so there’s nothing to cancel.'
        ]
      },
      rights: {
        title: 'Your legal rights',
        body: [
          'This policy comes on top of the rights the law gives you as a consumer, for example if the app is faulty. It doesn’t limit them.'
        ]
      }
    }
  }
})

/** Dansk skal have præcis de samme sider og afsnit. */
export type LegalTexts = ReturnType<typeof enLegal>
