import React, { useEffect, useState } from 'react'

function loadGoogleAnalytics() {
  if (window.__kesefkisGA) return

  window.dataLayer = window.dataLayer || []

  window.gtag = function() {
    window.dataLayer.push(arguments)
  }

  window.gtag('js', new Date())
  window.gtag('config', 'G-RD0QFQGNSW')

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-RD0QFQGNSW'
  document.head.appendChild(script)

  window.__kesefkisGA = true
}
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { israeliLocations } from './data/israeliLocations'
import { supabase } from './supabaseClient'
import { PromotionalPagesAdmin, PromotionalPage } from './PromotionalPages'

function getValidWebsiteUrl(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''

  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)

    if (!['http:', 'https:'].includes(parsed.protocol)) return ''
    if (!parsed.hostname || parsed.username || parsed.password) return ''

    return parsed.href
  } catch {
    return ''
  }
}
function AccountMenuIcon({ name, className = "w-5 h-5" }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  }

  const icons = {
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.2 1.8c-1.1 1-1.8 1.4-1.8 3" /><path d="M12 17h.01" /></>,
    listings: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    heart: <path d="M20.8 8.8c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10A4.6 4.6 0 0 1 12 6.2a4.6 4.6 0 0 1 8.8 2.6Z" />,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
    publish: <><path d="M12 5v14M5 12h14" /></>,
    messages: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" /><path d="M8 11h8M8 14h5" /></>,
    reports: <><path d="M12 3 21 19H3L12 3Z" /><path d="M12 9v4M12 16h.01" /></>,
    featured: <><path d="M4 5h16v14H4z" /><path d="m8 14 2.5-2.5 2 2L16 10l2 2" /></>,
    admin: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 8h10M7 12h10M7 16h6" /></>,
    promotions: <><path d="M4 7h16v13H4z" /><path d="M8 7V4h8v3M8 12h8M8 16h5" /></>,
    camera: <><path d="M4 7h3l1.5-2h7L17 7h3v12H4z" /><circle cx="12" cy="13" r="3.5" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  }

  return <svg {...common}>{icons[name] || icons.listings}</svg>
}
function App() {

  const navigate = useNavigate()
  const location = useLocation()

  const getRelativeTime = (createdAt) => {
    if (!createdAt) return ''

    const created = new Date(createdAt)
    const now = new Date()

    if (Number.isNaN(created.getTime())) return ''

    const diffMs = now.getTime() - created.getTime()

    // אם מסיבה כלשהי התאריך בעתיד
    if (diffMs < 0) return 'עלה עכשיו'

    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMinutes < 1) {
      return 'עלה עכשיו'
    }

    if (diffMinutes < 60) {
      return diffMinutes === 1
        ? 'עלה לפני דקה'
        : `עלה לפני ${diffMinutes} דקות`
    }

    if (diffHours < 24) {
      if (diffHours === 1) return 'עלה לפני שעה'
      if (diffHours === 2) return 'עלה לפני שעתיים'

      return `עלה לפני ${diffHours} שעות`
    }

    if (diffDays === 1) {
      return 'עלה אתמול'
    }

    if (diffDays < 7) {
      return `עלה לפני ${diffDays} ימים`
    }

    const diffWeeks = Math.floor(diffDays / 7)

    if (diffWeeks < 4) {
      return diffWeeks === 1
        ? 'עלה לפני שבוע'
        : `עלה לפני ${diffWeeks} שבועות`
    }

    const diffMonths = Math.floor(diffDays / 30)

    if (diffMonths < 12) {
      return diffMonths === 1
        ? 'עלה לפני חודש'
        : `עלה לפני ${diffMonths} חודשים`
    }

    const diffYears = Math.floor(diffDays / 365)

    return diffYears === 1
      ? 'עלה לפני שנה'
      : `עלה לפני ${diffYears} שנים`
  }

  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isAppInstalled, setIsAppInstalled] = useState(() => {
    try {
      return window.matchMedia('(display-mode: standalone)').matches ||
        navigator.standalone === true ||
        window.localStorage.getItem('kesefkis-app-installed') === 'true'
    } catch {
      return window.matchMedia('(display-mode: standalone)').matches ||
        navigator.standalone === true
    }
  })
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const [shareListing, setShareListing] = useState(null)
const [showWelcomePopup, setShowWelcomePopup] = useState(false)
const [pendingPublishAfterAuth, setPendingPublishAfterAuth] = useState(false)
  const [scrollToListings, setScrollToListings] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null)
      setIsAppInstalled(true)
      setShowInstallHelp(false)

      try {
        window.localStorage.setItem('kesefkis-app-installed', 'true')
      } catch {
        // Keep the installed state for this session.
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])
  useEffect(() => {
    const updateScrollTopVisibility = () => {
      setShowScrollTop(window.scrollY > 300)
    }

    updateScrollTopVisibility()
    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateScrollTopVisibility)
    }
  }, [])
  const handleInstallApp = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()

    const { outcome } = await deferredPrompt.userChoice

    console.log(`PWA install result: ${outcome}`)

    if (outcome === 'accepted') {
      setIsAppInstalled(true)

      try {
        window.localStorage.setItem('kesefkis-app-installed', 'true')
      } catch {
        // Keep the installed state for this session.
      }
    }

    setDeferredPrompt(null)
  }

  const categories = [
  'תיקונים לבית',
  'ניקיון',
  'צבע ושיפוצים',
  'אינסטלציה',
  'חשמל',
  'הובלות',
  'הרכבות והתקנות',
  'חפצים',
  'מחשבים ודיגיטל',
  'עיצוב ויצירה',
  'צילום ווידאו',
  'חיות מחמד',
  'ילדים ומשפחה',
  'עזרה לקשישים',
  'שיעורים פרטיים',
  'עבודות משרדיות',
  'גינה וחצר',
  'רכב',
  'אופניים וקורקינטים',
  'שליחויות',
  'עבודות מזדמנות',
  'אירועים ובילויים',
  'אוכל ובישול',
  'ביגוד ואביזרים',
  'ריהוט לבית',
  'מוצרי חשמל ואלקטרוניקה',
  'טלפונים וסלולר',
  'מכירה ומסירה',
  'קנייה וחיפוש',
  'השכרה',
  'שירותים לעסקים',
  'יופי וטיפוח',
  'ספורט וכושר',
  'תחביבים ואוספים',
  'שירותים אישיים',
  'אחר',
  'בריאות'
].sort((a, b) => a.localeCompare(b, 'he'))




// ניווט בין עמודי האתר
  const openPage = (page) => {
    setCurrentView(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

const handleShareListing = (listing) => {
  if (!listing) return

  const shareUrl =
    `https://kesefkis.co.il/share/${listing.id}`

  const shareData = {
    title: listing.title || 'מודעה בכסף כיס',
    text: listing.description
      ? `${listing.title}\n\n${listing.description}`
      : listing.title || 'מודעה בכסף כיס',
    url: shareUrl
  }

  setShareListing({
    listing,
    shareUrl,
    shareData
  })
}

  const [listings, setListings] = useState([])
  const [promotionalPages, setPromotionalPages] = useState([])

  const [analyticsConsent, setAnalyticsConsent] = useState(() => {
    return localStorage.getItem('kesefkis-analytics-consent') || ''
  })

  useEffect(() => {
    if (analyticsConsent === 'accepted') {
      loadGoogleAnalytics()
    }
  }, [analyticsConsent])

// =========================================================
// מודעות שאהבתי
// =========================================================

const [favoriteListings, setFavoriteListings] = useState(() => {
  try {
    const savedFavorites = localStorage.getItem('kesefkis-favorites')
    return savedFavorites ? JSON.parse(savedFavorites) : []
  } catch (error) {
    console.error('שגיאה בטעינת מועדפים:', error)
    return []
  }
})


useEffect(() => {
  localStorage.setItem(
    'kesefkis-favorites',
    JSON.stringify(favoriteListings)
  )
}, [favoriteListings])



  const [loading, setLoading] = useState(true)
  const [showInitialSplash, setShowInitialSplash] = useState(true)
  const [splashMinimumElapsed, setSplashMinimumElapsed] = useState(false)

  // Keep the splash visible for at least 5 seconds.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSplashMinimumElapsed(true)
    }, 5000)

    return () => window.clearTimeout(timer)
  }, [])

  // Hide only after both the minimum time and data loading are complete.
  useEffect(() => {
    if (!loading && splashMinimumElapsed) {
      setShowInitialSplash(false)
    }
  }, [loading, splashMinimumElapsed])

  // חיפוש וסינון מודעות
const [searchTerm, setSearchTerm] = useState(() => {
  const params = new URLSearchParams(location.search)
  return params.get('search') || ''
})

const [listingTypeFilter, setListingTypeFilter] = useState(() => {
  const params = new URLSearchParams(location.search)
  return params.get('type') || 'all'
})

const [categoryFilter, setCategoryFilter] = useState(() => {
  const params = new URLSearchParams(location.search)

  const pathParts = decodeURIComponent(location.pathname)
    .split('/')
    .filter(Boolean)

  if (
    pathParts.length === 2 &&
    pathParts[0] === 'קטגוריה'
  ) {
    const categorySlug = pathParts[1]

    const category = categories.find((item) => {
      const slug = item
        .trim()
        .replace(/\s+/g, '-')

      return slug === categorySlug
    })

    if (category) {
      return category
    }
  }

  return params.get('category') || 'all'
})

const [locationFilter, setLocationFilter] = useState(() => {
  const params = new URLSearchParams(location.search)

  const pathParts = decodeURIComponent(location.pathname)
    .split('/')
    .filter(Boolean)

  if (
    pathParts.length === 2 &&
    pathParts[0] === 'מיקום'
  ) {
    const locationSlug = pathParts[1]

    return locationSlug.replace(/-/g, ' ')
  }

  return params.get('location') || 'all'
})


useEffect(() => {
  const pathParts = decodeURIComponent(location.pathname)
    .split('/')
    .filter(Boolean)

  if (
    pathParts.length === 2 &&
    pathParts[0] === 'מיקום'
  ) {
    const locationSlug = pathParts[1]
    const locationName = locationSlug
      .replace(/-/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    setLocationFilter(locationName)
  }
}, [location.pathname])


// =========================================
// מיקום המשתמש
// =========================================
const [userLocation, setUserLocation] = useState(null)
const [userCity, setUserCity] = useState('')
const [locationLoading, setLocationLoading] = useState(false)
const [locationError, setLocationError] = useState('')
const [nearbyOnly, setNearbyOnly] = useState(false)
const [showMobileLocationSort, setShowMobileLocationSort] = useState(false)
const [locationRadius, setLocationRadius] = useState(5)
const [allCountry, setAllCountry] = useState(false)
const [sortByDistance, setSortByDistance] = useState(false)
const [listingSort, setListingSort] = useState('newest')
const [imageFilter, setImageFilter] = useState('all')
const [serviceLevelFilter, setServiceLevelFilter] = useState('all')
const [itemConditionFilter, setItemConditionFilter] = useState('all')
const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
const [showMobileSearchFilters, setShowMobileSearchFilters] = useState(false)
const [showMobileSearchPanel, setShowMobileSearchPanel] = useState(false)
const [globalSearchTerm, setGlobalSearchTerm] = useState('')
const [showGlobalSearchResults, setShowGlobalSearchResults] = useState(false)
const [globalSearchPlaceholder, setGlobalSearchPlaceholder] = useState('')

useEffect(() => {
  const examples = [
    'חפש שירות ליד הבית...',
    'מחפש בעל מקצוע?',
    'אולי פריט שחסר לך?'
  ]

  let phraseIndex = 0
  let characterIndex = 0
  let deleting = false
  let hold = 0

  const timer = window.setInterval(() => {
    if (hold > 0) {
      hold -= 1
      return
    }

    const phrase = examples[phraseIndex]

    if (!deleting) {
      characterIndex += 1
      setGlobalSearchPlaceholder(phrase.slice(0, characterIndex))

      if (characterIndex >= phrase.length) {
        deleting = true
        hold = 10
      }
    } else {
      characterIndex -= 1
      setGlobalSearchPlaceholder(phrase.slice(0, characterIndex))

      if (characterIndex <= 0) {
        deleting = false
        phraseIndex = (phraseIndex + 1) % examples.length
        hold = 3
      }
    }
  }, 90)

  return () => window.clearInterval(timer)
}, [])

useEffect(() => {
  if (!showGlobalSearchResults) return

  const handlePointerDown = (event) => {
    const wrapper = document.getElementById('kesefkis-global-search-wrap')

    if (wrapper && !wrapper.contains(event.target)) {
      setShowGlobalSearchResults(false)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setShowGlobalSearchResults(false)
    }
  }

  document.addEventListener('pointerdown', handlePointerDown)
  document.addEventListener('keydown', handleKeyDown)

  return () => {
    document.removeEventListener('pointerdown', handlePointerDown)
    document.removeEventListener('keydown', handleKeyDown)
  }
}, [showGlobalSearchResults])

const requestUserLocation = () => {
  if (!navigator.geolocation) {
    setLocationError('הדפדפן אינו תומך בזיהוי מיקום')
    return
  }

  setLocationLoading(true)
  setLocationError('')
  setUserCity('')

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords

      setUserLocation({
        latitude,
        longitude
      })

      console.log('📍 מיקום המשתמש:', {
        latitude,
        longitude
      })

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=he`
        )

        if (!response.ok) {
          throw new Error('שגיאה בקבלת כתובת')
        }

        const data = await response.json()

        const city =
          data.address?.city ||
          data.address?.town ||
          data.address?.village ||
          data.address?.municipality ||
          ''

        if (city) {
          console.log('🏙️ העיר שזוהתה:', city)

          setUserCity(city)
          setLocationError('')
        } else {
          setLocationError('המיקום זוהה, אך לא הצלחנו לזהות את העיר')
        }
      } catch (error) {
        console.error('שגיאה בזיהוי העיר:', error)
        setLocationError('המיקום זוהה, אך לא הצלחנו לזהות את העיר')
      } finally {
        setLocationLoading(false)
      }
    },
    (error) => {
      setLocationLoading(false)

      if (error.code === error.PERMISSION_DENIED) {
        setLocationError('הגישה למיקום נחסמה')
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        setLocationError('לא ניתן לזהות את המיקום כרגע')
      } else {
        setLocationError('לא הצלחנו לזהות את המיקום')
      }

      console.error('שגיאת מיקום:', {
        code: error.code,
        message: error.message,
        error
      })
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000
    }
  )
}




useEffect(() => {
  const params = new URLSearchParams()

  if (searchTerm.trim()) {
    params.set('search', searchTerm.trim())
  }

  if (listingTypeFilter !== 'all') {
    params.set('type', listingTypeFilter)
  }

  if (categoryFilter !== 'all') {
    params.set('category', categoryFilter)
  }

  if (locationFilter !== 'all') {
    params.set('location', locationFilter)
  }

  const query = params.toString()
  const newUrl = query ? `/?${query}` : '/'

  if (
  location.pathname === '/' &&
  location.search !== `?${query}`
) {
  navigate(newUrl, { replace: true })
}
}, [
  searchTerm,
  listingTypeFilter,
  categoryFilter,
  locationFilter
])

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // ניהול תצוגה: 'home' ללוח הראשי, 'my-listings' למודעות שלי
  const [currentView, setCurrentView] = useState('home')
  const [showAllCategories, setShowAllCategories] = useState(false)
const [showAllLocations, setShowAllLocations] = useState(false)
const [showMobileCategories, setShowMobileCategories] = useState(false)
const [mobileProfileOpen, setMobileProfileOpen] = useState(false)


  const [selectedListing, setSelectedListing] = useState(null)
  const [selectedPromotionalPage, setSelectedPromotionalPage] = useState(null)
  const [expandedListings, setExpandedListings] = useState({})
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false)
  const [isWhyKesefKisOpen, setIsWhyKesefKisOpen] = useState(false)
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false)
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
const [reportReason, setReportReason] = useState('')
const [reportDetails, setReportDetails] = useState('')

const [reports, setReports] = useState([])
const [isAdmin, setIsAdmin] = useState(false)
const [showReportsAdmin, setShowReportsAdmin] = useState(false)
const [showFeaturedAdmin, setShowFeaturedAdmin] = useState(false)
const [showAllListingsAdmin, setShowAllListingsAdmin] = useState(false)
const [allListingsSearch, setAllListingsSearch] = useState('')
const [featuredAdminLoading, setFeaturedAdminLoading] = useState(null)
const [reportsLoading, setReportsLoading] = useState(false)

  const [contactModalItem, setContactModalItem] = useState(null);
  const [contactListing, setContactListing] = useState(null);

  // ניהול מערכת הודעות פרטיות
const [messageModalOpen, setMessageModalOpen] = useState(false)
const [messageContent, setMessageContent] = useState('')
const [isSendingMessage, setIsSendingMessage] = useState(false)
const [messageStatus, setMessageStatus] = useState('')


// מערכת הודעות
const [messagesModalOpen, setMessagesModalOpen] = useState(false)
const [unreadMessagesCount, setUnreadMessagesCount] = useState(0)
const [myMessages, setMyMessages] = useState([])
const [loadingMessages, setLoadingMessages] = useState(false)
const [conversationList, setConversationList] = useState([])

const [selectedConversation, setSelectedConversation] = useState(null)
const [conversationMessages, setConversationMessages] = useState([])
const [loadingConversation, setLoadingConversation] = useState(false)
const [conversationContent, setConversationContent] = useState('')
const [isSendingConversationMessage, setIsSendingConversationMessage] = useState(false)


  // ניהול מצב עריכה
  const [editingListing, setEditingListing] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  // ניהול מצב משתמש והתחברות
  const [user, setUser] = useState(null)
  const [listingLikeCounts, setListingLikeCounts] = useState({})
const [likedListingIds, setLikedListingIds] = useState([])
const [updatingLikeListingId, setUpdatingLikeListingId] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false)

  // שדות הטופס ליצירת/עריכת מודעה (כולל קובץ תמונה)
  const [formData, setFormData] = useState({
  title: '',
  description: '',
  price: '',
  listing_type: 'offer',
  category: 'עבודות מזדמנות',
  categories: ['עבודות מזדמנות'],
  item_condition: '',
  service_level: '',
  location: '',
  advertiser_latitude: null,
  advertiser_longitude: null,
  latitude: null,
  longitude: null,
  service_location_is_precise: false,
  contact_name: '',
  website_url: '',
  phone: ''
})
const [imageFile, setImageFile] = useState(null)
const [additionalImageFiles, setAdditionalImageFiles] = useState([])
const [existingAdditionalImages, setExistingAdditionalImages] = useState([])
const [removeMainImage, setRemoveMainImage] = useState(false)
const [avatarFile, setAvatarFile] = useState(null)
const [galleryImage, setGalleryImage] = useState(null)

    // מעקב אחר מצב ההתחברות של המשתמש
  useEffect(() => {
  supabase.auth.getSession().then(async ({ data: { session } }) => {
  const currentUser = session?.user ?? null

  setUser(currentUser)

  if (currentUser) {
    await checkAdmin(currentUser)
  } else {
    setIsAdmin(false)
  }
})

  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange(async (_event, session) => {
    const currentUser = session?.user ?? null

setUser(currentUser)

if (currentUser) {
  await checkAdmin(currentUser)

  if (_event === 'SIGNED_IN') {
    const googleOAuthStarted = localStorage.getItem('kesefkis-google-oauth-started')

    if (googleOAuthStarted === '1') {
      localStorage.removeItem('kesefkis-google-oauth-started')

      const googleIdentity = currentUser.identities?.find(
        identity => identity.provider === 'google'
      )

      if (googleIdentity) {
        const oauthStartedAt = Number(
          localStorage.getItem('kesefkis-google-oauth-time') || '0'
        )

        const identityCreatedAt = new Date(
          googleIdentity.created_at
        ).getTime()

        localStorage.removeItem('kesefkis-google-oauth-time')

        if (oauthStartedAt && identityCreatedAt >= oauthStartedAt - 60000) {
          if (window.gtag) {
            window.gtag('event', 'sign_up', {
              method: 'google'
            })
          }
        }
      }
    }
  }
} else {
  setIsAdmin(false)
}
  })

  return () => subscription.unsubscribe()
}, [])




// Popup קבלת פנים למבקר חדש
useEffect(() => {
  const welcomeSeen = localStorage.getItem('kesefkis-welcome-popup-seen')

  if (welcomeSeen === '1') {
    return
  }

  const timer = setTimeout(async () => {
    try {
      const {
        data: { session }
      } = await supabase.auth.getSession()

      // לא מציגים למשתמש שכבר מחובר
      if (session?.user) {
        return
      }

      localStorage.setItem('kesefkis-welcome-popup-seen', '1')
      setShowWelcomePopup(true)
    } catch (error) {
      console.error('בדיקת משתמש ל-Popup נכשלה:', error)
    }
  }, 2500)

  return () => clearTimeout(timer)
}, [])




// המשך אוטומטי ליצירת מודעה אחרי התחברות
useEffect(() => {
  if (!user || !pendingPublishAfterAuth) {
    return
  }

  const timer = setTimeout(() => {
    setFormData({
      title: '',
      description: '',
      price: '',
      payment_type: 'cash',
      listing_type: 'offer',
      category: 'עבודות מזדמנות',
      categories: ['עבודות מזדמנות'],
      item_condition: '',
      service_level: '',
      location: '',
      advertiser_latitude: null,
      advertiser_longitude: null,
      latitude: null,
      longitude: null,
      service_location_is_precise: false,
      contact_name: '',
      website_url: '',
      phone: ''
    })

    setImageFile(null)
    setIsModalOpen(true)
    setPendingPublishAfterAuth(false)
  }, 150)

  return () => clearTimeout(timer)
}, [user, pendingPublishAfterAuth])




  // טעינת ההודעות של המשתמש

const loadMyMessages = async () => {
  if (!user) return

  setLoadingMessages(true)

  try {
    const { data: hiddenRows, error: hiddenError } = await supabase
      .from('message_hidden_for_user')
      .select('message_id')
      .eq('user_id', user.id)

    if (hiddenError) {
      console.error('שגיאה בטעינת הודעות מוסתרות:', hiddenError)
      return
    }

    const hiddenIds = new Set(
      (hiddenRows || []).map((row) => row.message_id)
    )

    const { data, error } = await supabase
      .from('messages')
      .select(`
        id,
        listing_id,
        sender_id,
        receiver_id,
        content,
        created_at,
        is_read
      `)
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('שגיאה בטעינת ההודעות:', error)
      return
    }

    const visibleMessages = (data || []).filter(
      (message) => !hiddenIds.has(message.id)
    )

    setMyMessages(visibleMessages)

    const unreadCount = visibleMessages.filter(
      (message) =>
        message.receiver_id === user.id &&
        message.is_read === false
    ).length

    setUnreadMessagesCount(unreadCount)
  } catch (error) {
    console.error('שגיאה בטעינת ההודעות:', error)
  } finally {
    setLoadingMessages(false)
  }
}

const hideMessageForMe = async (messageId) => {
  if (!user || !messageId) return

  if (!window.confirm('להסתיר את ההודעה הזו רק מהתיבה שלך?')) return

  try {
    const { error } = await supabase
      .from('message_hidden_for_user')
      .upsert(
        {
          user_id: user.id,
          message_id: messageId
        },
        {
          onConflict: 'user_id,message_id',
          ignoreDuplicates: true
        }
      )

    if (error) throw error

    setMyMessages((current) =>
      current.filter((message) => message.id !== messageId)
    )

    setConversationMessages((current) =>
      current.filter((message) => message.id !== messageId)
    )

    await loadMyMessages()
  } catch (error) {
    console.error('שגיאה בהסתרת ההודעה:', error)
    window.alert('לא הצלחנו להסתיר את ההודעה. נסה שוב.')
  }
}

const hideConversationForMe = async (conversation) => {
  if (!user || !conversation) return

  const conversationMessagesToHide = myMessages.filter((message) => {
    const sameListing =
      String(message.listing_id) === String(conversation.listingId)

    const sameParticipants =
      (
        message.sender_id === user.id &&
        message.receiver_id === conversation.otherUserId
      ) ||
      (
        message.sender_id === conversation.otherUserId &&
        message.receiver_id === user.id
      )

    return sameListing && sameParticipants
  })

  if (conversationMessagesToHide.length === 0) return

  if (!window.confirm('להסתיר את כל ההודעות בשיחה הזו רק מהתיבה שלך?')) {
    return
  }

  try {
    const rows = conversationMessagesToHide.map((message) => ({
      user_id: user.id,
      message_id: message.id
    }))

    const { error } = await supabase
      .from('message_hidden_for_user')
      .upsert(rows, {
        onConflict: 'user_id,message_id',
        ignoreDuplicates: true
      })

    if (error) throw error

    const hiddenIds = new Set(
      conversationMessagesToHide.map((message) => message.id)
    )

    setMyMessages((current) =>
      current.filter((message) => !hiddenIds.has(message.id))
    )

    setConversationMessages((current) =>
      current.filter((message) => !hiddenIds.has(message.id))
    )

    if (
      selectedConversation &&
      String(selectedConversation.listingId) === String(conversation.listingId) &&
      selectedConversation.otherUserId === conversation.otherUserId
    ) {
      setSelectedConversation(null)
    }

    await loadMyMessages()
  } catch (error) {
    console.error('שגיאה בהסתרת השיחה:', error)
    window.alert('לא הצלחנו להסתיר את השיחה. נסה שוב.')
  }
}

const hideAllMessagesForMe = async () => {
  if (!user || myMessages.length === 0) return

  if (!window.confirm('להסתיר את כל ההודעות מהתיבה שלך? ההודעות לא יימחקו מהמערכת ולא יוסתרו מהמשתמשים האחרים.')) {
    return
  }

  try {
    const rows = myMessages.map((message) => ({
      user_id: user.id,
      message_id: message.id
    }))

    const { error } = await supabase
      .from('message_hidden_for_user')
      .upsert(rows, {
        onConflict: 'user_id,message_id',
        ignoreDuplicates: true
      })

    if (error) throw error

    setMyMessages([])
    setConversationMessages([])
    setSelectedConversation(null)
    setUnreadMessagesCount(0)

    await loadMyMessages()
  } catch (error) {
    console.error('שגיאה בניקוי תיבת ההודעות:', error)
    window.alert('לא הצלחנו לנקות את התיבה. נסה שוב.')
  }
}




  
useEffect(() => {
  if (!user) {
    setMyMessages([])
    setUnreadMessagesCount(0)
    return
  }

  loadMyMessages()
}, [user, messagesModalOpen])


    // בניית רשימת שיחות מתוך כל ההודעות
  useEffect(() => {
    if (!user) {
      setConversationList([])
      return
    }

    const conversationsMap = new Map()

    for (const message of myMessages) {
      const otherUserId =
        message.sender_id === user.id
          ? message.receiver_id
          : message.sender_id

      const key = `${message.listing_id}_${otherUserId}`

      if (!conversationsMap.has(key)) {
        conversationsMap.set(key, {
          otherUserId,
          listingId: message.listing_id,
          lastMessage: message.content,
          lastCreatedAt: message.created_at,
          unreadCount: 0
        })
      }

      const conversation = conversationsMap.get(key)

      if (
        message.receiver_id === user.id &&
        message.is_read === false
      ) {
        conversation.unreadCount += 1
      }
    }

    setConversationList(
      Array.from(conversationsMap.values()).sort(
        (a, b) =>
          new Date(b.lastCreatedAt) -
          new Date(a.lastCreatedAt)
      )
    )
  }, [myMessages, user])



  // האזנה בזמן אמת להודעות חדשות
useEffect(() => {
  if (!user) return

  const channel = supabase
    .channel(`messages-realtime-${user.id}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      },
      (payload) => {
        const newMessage = payload.new

        if (
          newMessage.sender_id !== user.id &&
          newMessage.receiver_id !== user.id
        ) {
          return
        }

        setMyMessages((currentMessages) => {
          const alreadyExists = currentMessages.some(
            (message) => message.id === newMessage.id
          )

          if (alreadyExists) {
            return currentMessages
          }

          return [newMessage, ...currentMessages]
        })

        if (
          newMessage.receiver_id === user.id &&
          newMessage.is_read === false
        ) {
          setUnreadMessagesCount((count) => count + 1)
        }

        if (
          selectedConversation &&
          (
            (
              newMessage.sender_id === user.id &&
              newMessage.receiver_id === selectedConversation.otherUserId
            ) ||
            (
              newMessage.sender_id === selectedConversation.otherUserId &&
              newMessage.receiver_id === user.id
            )
          ) &&
          newMessage.listing_id === selectedConversation.listingId
        ) {
          setConversationMessages((currentMessages) => {
            const alreadyExists = currentMessages.some(
              (message) => message.id === newMessage.id
            )

            if (alreadyExists) {
              return currentMessages
            }

            return [...currentMessages, newMessage]
          })
        }
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}, [user, selectedConversation])



// טעינת שיחה בין המשתמש הנוכחי למשתמש אחר

const loadConversation = async (otherUserId, listingId) => {
  if (!user || !otherUserId) return

  setLoadingConversation(true)

  try {
    const { data: hiddenRows, error: hiddenError } = await supabase
      .from('message_hidden_for_user')
      .select('message_id')
      .eq('user_id', user.id)

    if (hiddenError) {
      console.error('שגיאה בטעינת הודעות מוסתרות:', hiddenError)
      return
    }

    const hiddenIds = new Set(
      (hiddenRows || []).map((row) => row.message_id)
    )

    const { data, error } = await supabase
      .from('messages')
      .select(`
        id,
        listing_id,
        sender_id,
        receiver_id,
        content,
        created_at,
        is_read
      `)
      .eq('listing_id', listingId)
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true })

    if (error) {
      console.error('שגיאה בטעינת השיחה:', error)
      return
    }

    const visibleMessages = (data || []).filter(
      (message) => !hiddenIds.has(message.id)
    )

    setConversationMessages(visibleMessages)

    const unreadMessages = visibleMessages.filter(
      (message) =>
        message.receiver_id === user.id &&
        message.is_read === false
    )

    if (unreadMessages.length > 0) {
      const unreadIds = unreadMessages.map((message) => message.id)

      const { error: updateError } = await supabase
        .from('messages')
        .update({ is_read: true })
        .in('id', unreadIds)

      if (updateError) {
        console.error('שגיאה בסימון הודעות כנקראו:', updateError)
      } else {
        setConversationMessages((currentMessages) =>
          currentMessages.map((message) =>
            unreadIds.includes(message.id)
              ? { ...message, is_read: true }
              : message
          )
        )

        setUnreadMessagesCount((count) =>
          Math.max(count - unreadMessages.length, 0)
        )

        setMyMessages((currentMessages) =>
          currentMessages.map((message) =>
            unreadIds.includes(message.id)
              ? { ...message, is_read: true }
              : message
          )
        )
      }
    }
  } catch (error) {
    console.error('שגיאה בטעינת השיחה:', error)
  } finally {
    setLoadingConversation(false)
  }
}





const checkAdmin = async (currentUser) => {
  if (!currentUser) {
    setIsAdmin(false)
    return false
  }

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', currentUser.id)
    .maybeSingle()

  if (error) {
    console.error('שגיאה בבדיקת הרשאת מנהל:', error)
    setIsAdmin(false)
    return false
  }

  const admin = !!data
  setIsAdmin(admin)

  return admin
}





const fetchReports = async () => {
  if (!isAdmin) return

  setReportsLoading(true)

  try {
    const { data, error } = await supabase
      .from('reports')
      .select(`
        id,
        listing_id,
        reporter_id,
        reason,
        details,
        status,
        admin_note,
        created_at,
        listings (
          id,
          title,
          description,
          category,
          price,
          location,
          phone
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('שגיאה בטעינת דיווחים:', error)

      alert(
        'לא הצלחנו לטעון את הדיווחים.\n\n' +
        error.message
      )

      return
    }

    setReports(data || [])
  } catch (err) {
    console.error('שגיאה לא צפויה בטעינת דיווחים:', err)

    alert(
      'אירעה שגיאה בטעינת הדיווחים.\n\n' +
      (err?.message || 'שגיאה לא ידועה')
    )
  } finally {
    setReportsLoading(false)
  }
}





const updateReportStatus = async (reportId, status, adminNote = null) => {
  if (!isAdmin) return

  try {
    const { error } = await supabase
      .from('reports')
      .update({
        status,
        admin_note: adminNote?.trim() || null,
        handled_at: status === 'pending' ? null : new Date().toISOString()
      })
      .eq('id', reportId)

    if (error) {
      console.error('שגיאה בעדכון דיווח:', error)

      alert(
        'לא הצלחנו לעדכן את הדיווח.\n\n' +
        error.message
      )

      return
    }

    await fetchReports()
  } catch (err) {
    console.error('שגיאה לא צפויה בעדכון דיווח:', err)

    alert(
      'אירעה שגיאה בעדכון הדיווח.\n\n' +
      (err?.message || 'שגיאה לא ידועה')
    )
  }
}





  // ניהול הדגשת מודעות - מנהל בלבד
  const handleFeatureListing = async (listingId) => {
  if (!isAdmin) return

  setFeaturedAdminLoading(listingId)

  try {
    const featuredUntil = new Date()
    featuredUntil.setMonth(featuredUntil.getMonth() + 1)

    const { data, error } = await supabase
  .from('listings')
  .update({
    is_featured: true,
    featured_until: featuredUntil.toISOString()
  })
  .eq('id', listingId)
  .select('id, title, is_featured, featured_until')

console.log('Feature update result:', {
  listingId,
  data,
  error
})

if (error) throw error

if (!data || data.length === 0) {
  throw new Error(
    'Supabase לא עדכן את המודעה. ייתכן שמדיניות ההרשאות (RLS) חוסמת עדכון של המודעה הזו.'
  )
}

    if (error) throw error

    await fetchListings()

    alert('המודעה הודגשה בהצלחה לחודש אחד.')
  } catch (error) {
    console.error('שגיאה בהדגשת המודעה:', error)

    alert(
      'אירעה שגיאה בהדגשת המודעה.\n\n' +
      (error?.message || 'שגיאה לא ידועה')
    )
  } finally {
    setFeaturedAdminLoading(null)
  }
}

const handleUnfeatureListing = async (listingId) => {
  if (!isAdmin) return

  setFeaturedAdminLoading(listingId)

  try {
    const { error } = await supabase
      .from('listings')
      .update({
        is_featured: false,
        featured_until: null
      })
      .eq('id', listingId)

    if (error) throw error

    await fetchListings()

    alert('הדגשת המודעה הוסרה.')
  } catch (error) {
    console.error('שגיאה בהסרת הדגשת המודעה:', error)

    alert(
      'אירעה שגיאה בהסרת ההדגשה.\n\n' +
      (error?.message || 'שגיאה לא ידועה')
    )
  } finally {
    setFeaturedAdminLoading(null)
  }
}







const handleToggleListingPause = async (listing) => {
  if (!isAdmin || !listing?.id) return

  const nextPausedState = listing.is_paused !== true
  const actionText = nextPausedState ? 'להשהות' : 'להפעיל מחדש'

  if (!window.confirm(`האם אתה בטוח שברצונך ${actionText} את המודעה "${listing.title || 'ללא כותרת'}"?`)) {
    return
  }

  setFeaturedAdminLoading(listing.id)

  try {
    const { data, error } = await supabase
      .from('listings')
      .update({ is_paused: nextPausedState })
      .eq('id', listing.id)
      .select('id, title, is_paused')

    if (error) throw error

    if (!data || data.length === 0) {
      throw new Error('העדכון לא בוצע. יש לבדוק את הרשאות המנהל ב-Supabase.')
    }

    await fetchListings()

    alert(nextPausedState ? 'המודעה הושהתה ולא תוצג לציבור.' : 'המודעה הופעלה מחדש.')
  } catch (error) {
    console.error('שגיאה בשינוי סטטוס המודעה:', error)
    alert('לא ניתן לשנות את סטטוס המודעה.\n\n' + (error?.message || 'שגיאה לא ידועה'))
  } finally {
    setFeaturedAdminLoading(null)
  }
}







  // טעינת מודעות מ-Supabase
  const fetchListings = async () => {
  setLoading(true)

  const { data, error } = await supabase
    .from('listings')
    .select(`
      *,
      profiles (
  id,
  full_name,
  avatar_url,
  created_at
)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching listings:', error)
  } else {
    const advertiserListingCounts = (data || []).reduce(
  (counts, listing) => {
    if (listing.user_id) {
      counts[listing.user_id] =
        (counts[listing.user_id] || 0) + 1
    }

    return counts
  },
  {}
)

const listingsWithAdvertiser = (data || []).map((listing) => ({
  ...listing,
  advertiser_name:
    listing.profiles?.full_name ||
    listing.contact_name ||
    'משתמש רשום',
  advertiser_avatar:
    listing.profiles?.avatar_url ||
    null,
  advertiser_created_at:
    listing.profiles?.created_at ||
    null,
  advertiser_listing_count:
    listing.user_id
      ? advertiserListingCounts[listing.user_id] || 0
      : 0
}))

    setListings(listingsWithAdvertiser)
  }

  setLoading(false)

}


  useEffect(() => {
    fetchListings()
  }, [])

  useEffect(() => {
    let cancelled = false

    const fetchPromotionalPages = async () => {
      const { data, error } = await supabase
        .from('promotional_pages')
        .select('id, slug, title, description, image_url, category, location, created_at')
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching promotional pages:', error)
        return
      }

      if (!cancelled) {
        setPromotionalPages(data || [])
      }
    }

    fetchPromotionalPages()

    return () => {
      cancelled = true
    }
  }, [])


  
useEffect(() => {
  let cancelled = false

  const fetchListingLikes = async () => {
    try {
      // טעינת מספר הלייקים לכל מודעה
      const { data: countsData, error: countsError } = await supabase
        .from('listing_like_counts')
        .select('listing_id, like_count')

      if (countsError) throw countsError

      const counts = {}

      ;(countsData || []).forEach((row) => {
        counts[row.listing_id] = Number(row.like_count) || 0
      })

      if (!cancelled) {
        setListingLikeCounts(counts)
      }

      // משתמש לא מחובר אינו יכול לתת לייק משותף
      if (!user) {
        if (!cancelled) {
          setLikedListingIds([])
        }
        return
      }

      // טעינת הלייקים של המשתמש המחובר בלבד
      const { data: likedData, error: likedError } = await supabase
        .from('listing_likes')
        .select('listing_id')
        .eq('user_id', user.id)

      if (likedError) throw likedError

      if (!cancelled) {
        setLikedListingIds(
          (likedData || []).map((row) => row.listing_id)
        )
      }
    } catch (error) {
      console.error('שגיאה בטעינת לייקים:', error)
    }
  }

  fetchListingLikes()

  return () => {
    cancelled = true
  }
}, [user])


useEffect(() => {
  const pathParts = decodeURIComponent(location.pathname)
    .split('/')
    .filter(Boolean)

  if (
    pathParts.length !== 2 ||
    pathParts[0] !== 'מודעה'
  ) {
    return
  }

  if (!listings.length) {
    setSelectedListing(null)
    return
  }

  const listingId = pathParts[1]

  const listing = listings.find(
    (item) => String(item.id) === String(listingId)
  )

  if (listing && listing.is_paused !== true) {
    setSelectedListing(listing)
  } else {
    setSelectedListing(null)
  }
}, [listings, location.pathname])


  useEffect(() => {
    if (!scrollToListings) return
    if (loading) return

    const listingsSection = document.getElementById('listings-section')

    if (!listingsSection) return

    listingsSection.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })

    setScrollToListings(false)
  }, [scrollToListings, loading, location.pathname])


  useEffect(() => {
    const pathParts = decodeURIComponent(location.pathname)
      .split('/')
      .filter(Boolean)

  const isCategoryPage =
    pathParts.length === 2 &&
    pathParts[0] === 'קטגוריה'

  const isLocationPage =
    pathParts.length === 2 &&
    pathParts[0] === 'מיקום'

  let categoryFromUrl = null

  if (isCategoryPage) {
    const categorySlug = pathParts[1]

    categoryFromUrl = categories.find((item) => {
      const slug = item
        .trim()
        .replace(/\s+/g, '-')

      return slug === categorySlug
    })
  }

  let locationFromUrl = null

  if (isLocationPage) {
    locationFromUrl = pathParts[1]
      .replace(/-/g, ' ')
  }

  if (selectedListing) {
    document.title = `${selectedListing.title} | כסף כיס`
    return
  }

  if (categoryFromUrl) {
    document.title = `${categoryFromUrl} - מודעות, עבודות, שירותים ופריטים | כסף כיס`
    return
  }

  if (locationFromUrl) {
    document.title = `מודעות ועבודות ב${locationFromUrl} | כסף כיס`
    return
  }

  const titleParts = []

  if (categoryFilter !== 'all') {
    titleParts.push(categoryFilter)
  }

  if (locationFilter !== 'all') {
    titleParts.push(locationFilter)
  }

    if (listingTypeFilter === 'offer') {
    titleParts.push('שירותים')
  } else if (listingTypeFilter === 'request') {
    titleParts.push('בקשות שירות')
  } else if (listingTypeFilter === 'item_offer') {
    titleParts.push('פריטים למכירה, מסירה והחלפה')
  } else if (listingTypeFilter === 'item_request') {
    titleParts.push('בקשות לפריטים')
  }

  if (titleParts.length > 0) {
    document.title = `${titleParts.join(' ב')} | כסף כיס`
    return
  }

  if (searchTerm.trim()) {
    document.title = `חיפוש: ${searchTerm.trim()} | כסף כיס`
    return
  }

  document.title = 'כסף כיס - לוח מודעות ועבודות מזדמנות'
}, [
  selectedListing,
  searchTerm,
  listingTypeFilter,
  categoryFilter,
  locationFilter,
  location.pathname
])



useEffect(() => {
  const defaultDescription =
    'כסף כיס - לוח מודעות לעבודות מזדמנות, שירותים ועזרה בין אנשים.'

  const pathParts = decodeURIComponent(location.pathname)
    .split('/')
    .filter(Boolean)

  const isCategoryPage =
    pathParts.length === 2 &&
    pathParts[0] === 'קטגוריה'

  let categoryFromUrl = null

  if (isCategoryPage) {
    const categorySlug = pathParts[1]

    categoryFromUrl = categories.find((item) => {
      const slug = item
        .trim()
        .replace(/\s+/g, '-')

      return slug === categorySlug
    })
  }

  let description = defaultDescription

  if (selectedListing) {
    const parts = [
      selectedListing.title,
      selectedListing.category,
      selectedListing.location
    ].filter(Boolean)

    description = `${parts.join(' | ')} - כסף כיס`
  } else if (categoryFromUrl) {
  description =
    `מודעות, עבודות, שירותים ופריטים בתחום ${categoryFromUrl} - חיפוש ומציאת עבודות, שירותים ופריטים בכסף כיס`
} else if (locationFilter !== 'all') {
  description =
    `מודעות, עבודות, שירותים ופריטים ב${locationFilter} - חיפוש ומציאת עבודות, שירותים ופריטים מקומיים בכסף כיס`
  } else {
    const parts = []

    if (categoryFilter !== 'all') {
      parts.push(categoryFilter)
    }

    if (locationFilter !== 'all') {
      parts.push(locationFilter)
    }

        if (listingTypeFilter === 'offer') {
      parts.push('שירותים')
    } else if (listingTypeFilter === 'request') {
      parts.push('בקשות שירות')
    } else if (listingTypeFilter === 'item_offer') {
      parts.push('פריטים למכירה, מסירה והחלפה')
    } else if (listingTypeFilter === 'item_request') {
      parts.push('בקשות לפריטים')
    }

    if (searchTerm.trim()) {
      parts.push(`חיפוש: ${searchTerm.trim()}`)
    }

    if (parts.length > 0) {
      description =
        `${parts.join(' | ')} - מודעות, שירותים ועבודות מזדמנות בכסף כיס`
    }
  }

  let meta = document.querySelector('meta[name="description"]')

  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'description')
    document.head.appendChild(meta)
  }

  meta.setAttribute('content', description)

    const canonicalUrl = `https://kesefkis.co.il${location.pathname}`
  let canonical = document.querySelector('link[rel="canonical"]')

  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }

  canonical.setAttribute('href', canonicalUrl)

  const ogTags = {
    'og:title': document.title,
    'og:description': description,
    'og:url': canonicalUrl,
    'og:type': selectedListing ? 'article' : 'website',
    'og:image': 'https://kesefkis.co.il/icon.png',
    'og:site_name': 'כסף כיס'
  }

  Object.entries(ogTags).forEach(([property, content]) => {
    let tag = document.querySelector(`meta[property="${property}"]`)

    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('property', property)
      document.head.appendChild(tag)
    }

    tag.setAttribute('content', content)
  })

  const jsonLdData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'כסף כיס',
    url: 'https://kesefkis.co.il/',
    description
  }

  let jsonLd = document.querySelector('script[data-seo="jsonld"]')

  if (!jsonLd) {
    jsonLd = document.createElement('script')
    jsonLd.setAttribute('type', 'application/ld+json')
    jsonLd.setAttribute('data-seo', 'jsonld')
    document.head.appendChild(jsonLd)
  }

  jsonLd.textContent = JSON.stringify(jsonLdData)
}, [
  selectedListing,
  searchTerm,
  listingTypeFilter,
  categoryFilter,
  locationFilter,
  location.pathname
])


  // טיפול בשינוי קלט בטופס
  const handleChange = (e) => {
  const { name, value } = e.target

    if (name === 'category') {
    setFormData((prev) => ({
      ...prev,
      category: value,

      listing_type:
        value === 'חפצים'
          ? (prev.listing_type === 'item_request' ? 'item_request' : 'item_offer')
          : (prev.listing_type === 'item_request' || prev.listing_type === 'item_offer'
              ? 'offer'
              : prev.listing_type),

      ...(value !== 'חפצים' && prev.payment_type === 'free'
        ? {
            payment_type: 'cash',
            price: ''
          }
        : {})
    }))
    return
  }

  if (name === 'categories') {
    setFormData((prev) => ({
      ...prev,
      categories: Array.isArray(value)
        ? value.slice(0, 3)
        : prev.categories
    }))
    return
  }

  setFormData((prev) => ({ ...prev, [name]: value }))
}

const handleSetGpsLocation = (locationType) => {
  if (!navigator.geolocation) {
    alert('הדפדפן אינו תומך בזיהוי מיקום.')
    return
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords

      setFormData((prev) => {
        if (locationType === 'advertiser') {
          return {
            ...prev,
            advertiser_latitude: latitude,
            advertiser_longitude: longitude
          }
        }

        return {
          ...prev,
          latitude,
          longitude,
          service_location_is_precise: true
        }
      })

      alert(
        locationType === 'advertiser'
          ? 'מיקום המפרסם נשמר בטופס.'
          : 'מיקום השירות או הפריט נשמר בטופס.'
      )
    },
    (error) => {
      const message =
        error.code === 1
          ? 'לא ניתנה הרשאה למיקום. אפשר לאשר גישה למיקום בהגדרות הדפדפן.'
          : error.code === 2
            ? 'לא ניתן לזהות את המיקום כרגע.'
            : 'זיהוי המיקום ארך זמן רב מדי. נסה שוב.'

      alert(message)
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  )
}

    // פונקציית עזר להעלאת קובץ ל-Supabase Storage
  const uploadFileToStorage = async (file, bucketName) => {
    if (!file) return null

    let fileToUpload = file
    let fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'

    // תמונות של מודעות עוברות נרמול ל-JPEG בגודל בטוח
    if (bucketName === 'listings-images') {
      const imageUrl = URL.createObjectURL(file)

      try {
        const normalizedFile = await new Promise((resolve, reject) => {
          const img = new Image()

          img.onload = () => {
            try {
              const maxSize = 1920
              const originalWidth = img.naturalWidth
              const originalHeight = img.naturalHeight

              if (!originalWidth || !originalHeight) {
                reject(new Error('לתמונה אין מידות תקינות'))
                return
              }

              const scale = Math.min(
                1,
                maxSize / Math.max(originalWidth, originalHeight)
              )

              const width = Math.max(
                1,
                Math.round(originalWidth * scale)
              )

              const height = Math.max(
                1,
                Math.round(originalHeight * scale)
              )

              const canvas = document.createElement('canvas')
              canvas.width = width
              canvas.height = height

              const ctx = canvas.getContext('2d')

              if (!ctx) {
                reject(new Error('לא ניתן ליצור Canvas לתמונה'))
                return
              }

              ctx.drawImage(
                img,
                0,
                0,
                originalWidth,
                originalHeight,
                0,
                0,
                width,
                height
              )

              canvas.toBlob(
                (blob) => {
                  if (!blob || blob.size === 0) {
                    reject(new Error('לא ניתן ליצור קובץ JPEG מהתמונה'))
                    return
                  }

                  resolve(
                    new File(
                      [blob],
                      `${Date.now()}.jpg`,
                      {
                        type: 'image/jpeg',
                        lastModified: Date.now()
                      }
                    )
                  )
                },
                'image/jpeg',
                0.88
              )
            } catch (error) {
              reject(error)
            }
          }

          img.onerror = () => {
            reject(
              new Error(
                `הדפדפן לא הצליח לקרוא את התמונה. סוג הקובץ: ${file.type || 'לא ידוע'}`
              )
            )
          }

          img.src = imageUrl
        })

        fileToUpload = normalizedFile
        fileExt = 'jpg'
      } catch (error) {
        console.error('נרמול תמונת מודעה נכשל:', {
          name: file.name,
          type: file.type,
          size: file.size,
          error
        })

        throw new Error(
          `לא ניתן לעבד את התמונה. נסה לבחור את התמונה שוב או להשתמש בתמונה אחרת. (${error?.message || 'שגיאה לא ידועה'})`
        )
      } finally {
        URL.revokeObjectURL(imageUrl)
      }
    }

    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, fileToUpload, {
        contentType: fileToUpload.type || file.type
      })

    if (uploadError) {
      throw uploadError
    }

    const { data } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath)

    return data.publicUrl
  }
  const handleAuth = async (e) => {
    e.preventDefault()
    setAuthError('')
    setIsSubmitting(true)

    if (authMode === 'signup') {
  const { error } = await supabase.auth.signUp({ email, password })

  if (error) {
    setAuthError(error.message)
  } else {
    if (window.gtag) {
      window.gtag('event', 'sign_up', {
        method: 'email'
      })
    }

    alert('נרשמת בהצלחה! כעת תוכל להתחבר.')
    setAuthMode('login')
  }
} else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setAuthError(error.message)
      } else {
        setIsAuthModalOpen(false)
        setEmail('')
        setPassword('')
      }
    }
    setIsSubmitting(false)
  }

  // התחברות באמצעות Google

// התחברות באמצעות Google
const handleGoogleLogin = async () => {
  const redirectUrl = window.location.origin

  localStorage.setItem('kesefkis-google-oauth-started', '1')
  localStorage.setItem('kesefkis-google-oauth-time', String(Date.now()))

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl
    }
  })

  if (error) {
    localStorage.removeItem('kesefkis-google-oauth-started')
    localStorage.removeItem('kesefkis-google-oauth-time')
    setAuthError(error.message)
  }
}

  // התנתקות מהמערכת
  const handleLogout = async () => {
    await supabase.auth.signOut()
    setCurrentView('home')
  }

  // העלאת תמונת פרופיל למשתמש המחובר
 const handleUpdateAvatar = async (e) => {
  const file = e.target.files[0]
  if (!file || !user) return

  try {
    setIsSubmitting(true)

    const avatarUrl = await uploadFileToStorage(file, 'avatars')

    // שמירת התמונה גם בפרופיל המשתמש
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        avatar_url: avatarUrl
      })

    if (profileError) throw profileError

    // שמירה גם ב-Supabase Auth כדי שהכותרת והפרופיל הקיימים ימשיכו לעבוד
    const { error: authError } = await supabase.auth.updateUser({
      data: { avatar_url: avatarUrl }
    })

    if (authError) throw authError

    // רענון המשתמש המחובר
    const { data: { session } } = await supabase.auth.getSession()
    setUser(session?.user ?? null)

    alert('תמונת הפרופיל עודכנה בהצלחה!')
  } catch (error) {
    alert('שגיאה בעדכון תמונת הפרופיל: ' + error.message)
  } finally {
    setIsSubmitting(false)
  }
}

 // פתיחת מודל פרסום מודעה
const handleOpenPublishModal = () => {
  if (!user) {
    setAuthMode('login')
    setIsAuthModalOpen(true)
  } else {
    setFormData({
  title: '',
  description: '',
  price: '',
  payment_type: 'cash',
  listing_type: 'offer',
  category: 'עבודות מזדמנות',
  categories: ['עבודות מזדמנות'],
  item_condition: '',
  service_level: '',
  location: '',
  advertiser_latitude: null,
  advertiser_longitude: null,
  latitude: null,
  longitude: null,
  service_location_is_precise: false,
  contact_name: '',
  website_url: '',
  phone: ''
})
    setImageFile(null)
    setIsModalOpen(true)
  }
}

// שליחת מודעה חדשה (כולל תמונה ומיקום גיאוגרפי)
useEffect(() => {
  if (location.state?.openPublishForm !== true) return

  navigate(location.pathname, { replace: true, state: null })

  if (!user) {
    setPendingPublishAfterAuth(true)
  }

  handleOpenPublishModal()
}, [location.key])
const handleSubmit = async (e) => {
  e.preventDefault()
  if (!user) return

  setIsSubmitting(true)

  try {
    let imageUrl = null
    let imageUrls = []

    // העלאת התמונה הראשית
    if (imageFile) {
      imageUrl = await uploadFileToStorage(
        imageFile,
        'listings-images'
      )
    }

    // העלאת התמונות הנוספות
    if (additionalImageFiles.length > 0) {
      imageUrls = await Promise.all(
        additionalImageFiles.map((file) =>
          uploadFileToStorage(file, 'listings-images')
        )
      )
    }

    // ברירת מחדל - אין קואורדינטות
    // שימוש בקואורדינטות שנבחרו במפורש בטופס
    const latitude =
      formData.service_location_is_precise === true &&
      formData.latitude != null
        ? Number(formData.latitude)
        : null

    const longitude =
      formData.service_location_is_precise === true &&
      formData.longitude != null
        ? Number(formData.longitude)
        : null
    const newListing = {
      title: formData.title,
      description: formData.description,
      price: formData.price
        ? parseFloat(formData.price)
        : null,
      payment_type: formData.payment_type,
      listing_type: formData.listing_type,
      category: formData.category,
      item_condition: formData.category === 'חפצים' ? (formData.item_condition || null) : null,
      service_level: formData.listing_type === 'offer' ? (formData.service_level || null) : null,
categories:
  Array.isArray(formData.categories) && formData.categories.length > 0
    ? formData.categories.slice(0, 3)
    : [formData.category],
location: formData.location,
      latitude,
      longitude,
      advertiser_latitude: formData.advertiser_latitude,
      advertiser_longitude: formData.advertiser_longitude,
      service_location_is_precise: formData.service_location_is_precise === true,
      contact_name: formData.contact_name,
      website_url: String(formData.website_url || '').trim() || null,
      phone: formData.phone,
      image_url: imageUrl,
      image_urls: imageUrls,
      user_id: user.id
    }

    const { error } = await supabase
      .from('listings')
      .insert([newListing])

    if (error) throw error

    setIsModalOpen(false)

    setImageFile(null)
    setAdditionalImageFiles([])

    fetchListings()
  } catch (error) {
    alert('שגיאה בפרסום המודעה: ' + error.message)
  } finally {
    setIsSubmitting(false)
  }
}

// פתיחת מודל עריכה
const handleOpenEditModal = (item) => {
  setEditingListing(item)

  setFormData({
    title: item.title || '',
    description: item.description || '',
    price: item.price || '',
    payment_type: item.payment_type || 'cash',
    listing_type: item.listing_type || 'offer',
    category: item.category || 'עבודות מזדמנות',
    item_condition: item.item_condition || '',
    service_level: item.service_level || '',
categories:
  Array.isArray(item.categories) && item.categories.length > 0
    ? item.categories.slice(0, 3)
    : [item.category || 'עבודות מזדמנות'],
location: item.location || '',
    advertiser_latitude: item.advertiser_latitude ?? null,
    advertiser_longitude: item.advertiser_longitude ?? null,
    latitude: item.service_location_is_precise === true ? item.latitude ?? null : null,
    longitude: item.service_location_is_precise === true ? item.longitude ?? null : null,
    service_location_is_precise: item.service_location_is_precise === true,
    contact_name: item.contact_name || '',
    website_url: item.website_url || '',
    phone: item.phone || ''
  })

  setImageFile(null)

  setExistingAdditionalImages(
    Array.isArray(item.image_urls)
      ? item.image_urls
      : []
  )

  setAdditionalImageFiles([])

  setRemoveMainImage(false)

  setIsEditModalOpen(true)
}

// שמירת שינויים בעריכת מודעה
const handleUpdateListing = async (e) => {
  e.preventDefault()
  if (!editingListing) return

  setIsSubmitting(true)

  try {
    // =========================================================
    // תמונה ראשית
    // =========================================================

    let imageUrl = removeMainImage
      ? null
      : editingListing.image_url || null

    // אם נבחרה תמונה חדשה - היא מחליפה את הראשית
    if (imageFile) {
      imageUrl = await uploadFileToStorage(
        imageFile,
        'listings-images'
      )
    }

    // =========================================================
    // תמונות נוספות קיימות
    // =========================================================

    const currentAdditionalImages = Array.isArray(
      existingAdditionalImages
    )
      ? existingAdditionalImages
      : []

    // =========================================================
    // תמונות נוספות חדשות
    // =========================================================

    let newAdditionalImageUrls = []

    if (additionalImageFiles.length > 0) {
      newAdditionalImageUrls = await Promise.all(
        additionalImageFiles.map((file) =>
          uploadFileToStorage(
            file,
            'listings-images'
          )
        )
      )
    }

    // לא יותר מ-4 תמונות נוספות
    const finalAdditionalImages = [
      ...currentAdditionalImages,
      ...newAdditionalImageUrls
    ].slice(0, 4)

    // =========================================================
    // נתוני המודעה
    // =========================================================

    const updatedData = {
  title: formData.title,
  description: formData.description,
  price: formData.price
    ? parseFloat(formData.price)
    : null,
  payment_type: formData.payment_type || 'cash',
listing_type: formData.listing_type,
category: formData.category,
item_condition: formData.category === 'חפצים' ? (formData.item_condition || null) : null,
service_level: formData.listing_type === 'offer' ? (formData.service_level || null) : null,
categories:
  Array.isArray(formData.categories) && formData.categories.length > 0
    ? formData.categories.slice(0, 3)
    : [formData.category],
location: formData.location,
  latitude:
    formData.service_location_is_precise === true
      ? formData.latitude
      : null,
  longitude:
    formData.service_location_is_precise === true
      ? formData.longitude
      : null,
  advertiser_latitude: formData.advertiser_latitude,
  advertiser_longitude: formData.advertiser_longitude,
  service_location_is_precise: formData.service_location_is_precise === true,
  contact_name: formData.contact_name,
  website_url: String(formData.website_url || '').trim() || null,
  phone: formData.phone,
  image_url: imageUrl,
  image_urls: finalAdditionalImages,
  updated_at: new Date().toISOString()
}

    const { data, error } = await supabase
      .from('listings')
      .update(updatedData)
      .eq('id', editingListing.id)
      .select()

    if (error) {
      throw error
    }

    console.log('Updated successfully:', data)

    // איפוס
    setIsEditModalOpen(false)
    setEditingListing(null)
    setImageFile(null)
    setAdditionalImageFiles([])
    setExistingAdditionalImages([])
    setRemoveMainImage(false)

    await fetchListings()

  } catch (error) {
    console.error('Update error details:', error)

    alert(
      'שגיאה בעדכון המודעה: ' +
      (error.message || JSON.stringify(error))
    )

  } finally {
    setIsSubmitting(false)
  }
}



// =========================================================
// הוספה או הסרה ממודעות שאהבתי
// =========================================================

const toggleFavorite = (listingId) => {
  setFavoriteListings((previousFavorites) => {
    if (previousFavorites.includes(listingId)) {
      return previousFavorites.filter((id) => id !== listingId)
    }

    return [...previousFavorites, listingId]
  })
}





const toggleListingLike = async (listingId) => {
  if (!user) {
    alert('כדי שהלייק ייספר, צריך להתחבר לחשבון.')
    return
  }

  if (updatingLikeListingId === listingId) return

  const alreadyLiked = likedListingIds.includes(listingId)

  setUpdatingLikeListingId(listingId)

  try {
    if (alreadyLiked) {
      const { error } = await supabase
        .from('listing_likes')
        .delete()
        .eq('listing_id', listingId)
        .eq('user_id', user.id)

      if (error) throw error

      setLikedListingIds((previous) =>
        previous.filter((id) => id !== listingId)
      )

      setListingLikeCounts((previous) => ({
        ...previous,
        [listingId]: Math.max(
          0,
          (previous[listingId] || 0) - 1
        )
      }))
    } else {
      const { error } = await supabase
        .from('listing_likes')
        .insert({
          listing_id: listingId,
          user_id: user.id
        })

      if (error) throw error

      setLikedListingIds((previous) =>
        previous.includes(listingId)
          ? previous
          : [...previous, listingId]
      )

      setListingLikeCounts((previous) => ({
        ...previous,
        [listingId]: (previous[listingId] || 0) + 1
      }))
    }
  } catch (error) {
    console.error('שגיאה בעדכון לייק:', error)
    alert('לא הצלחנו לעדכן את הלייק. נסה שוב.')
  } finally {
    setUpdatingLikeListingId(null)
  }
}



// מחיקת מודעה
const handleDeleteListing = async (id) => {
  if (!window.confirm('האם אתה בטוח שברצונך למחוק מודעה זו?')) return

  try {
    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('שגיאה במחיקת מודעה:', error)

      alert(
        'שגיאה במחיקת המודעה:\n\n' +
        error.message
      )

      return
    }

    // רענון הרשימה לאחר מחיקה מוצלחת
    await fetchListings()

    alert('המודעה נמחקה בהצלחה.')
  } catch (err) {
    console.error('שגיאה לא צפויה במחיקת מודעה:', err)

    alert(
      'אירעה שגיאה לא צפויה במחיקת המודעה.\n\n' +
      (err?.message || 'שגיאה לא ידועה')
    )
  }
}

  const myListings = user
  ? listings.filter(item => item.user_id === user.id)
  : []

const pathParts = decodeURIComponent(location.pathname)
  .split('/')
  .filter(Boolean)

const isAdvertiserPage =
  pathParts.length === 2 &&
  pathParts[0] === 'מפרסם'

const advertiserFilter = isAdvertiserPage
  ? pathParts[1]
  : null

const baseListings =
  currentView === 'my-listings'
    ? myListings
    : currentView === 'favorites'
      ? listings.filter(item => favoriteListings.includes(item.id))
      : currentView === 'liked'
        ? listings.filter(item => likedListingIds.includes(item.id))
        : advertiserFilter
          ? listings.filter(
              item => String(item.user_id) === String(advertiserFilter)
            )
          : listings


const getGlobalSearchText = (value) =>
  String(value || '').trim().toLocaleLowerCase('he')

const globalSearchQuery = getGlobalSearchText(globalSearchTerm)

const globalSearchMatches = globalSearchQuery
  ? listings.filter((item) => {
      if (item.is_paused === true) return false

      const itemCategories =
        Array.isArray(item.categories) && item.categories.length > 0
          ? item.categories
          : [item.category]

      const serviceLevelLabels = {
        beginner: 'מתחיל לומד',
        knowledgeable: 'בעל ידע ויכולת לעזור',
        experienced: 'מנוסה',
        professional: 'בעל מקצוע'
      }

      const conditionLabels = {
        new: 'חדש',
        used: 'משומש',
        defective: 'תקול או מקולקל'
      }

      const searchableValues = [
        item.title,
        item.description,
        item.category,
        item.location,
        item.advertiser_name,
        item.contact_name,
        item.listing_type,
        serviceLevelLabels[item.service_level],
        conditionLabels[item.item_condition],
        ...itemCategories
      ]

      return searchableValues.some((value) =>
        getGlobalSearchText(value).includes(globalSearchQuery)
      )
    })
  : []

const globalServiceResults = globalSearchMatches
  .filter((item) =>
    ['offer', 'request'].includes(item.listing_type)
  )
  .slice(0, 4)

const globalItemResults = globalSearchMatches
  .filter((item) =>
    ['item_offer', 'item_request'].includes(item.listing_type)
  )
  .slice(0, 4)

const globalCategoryResults = globalSearchQuery
  ? categories
      .filter((category) =>
        getGlobalSearchText(category).includes(globalSearchQuery)
      )
      .slice(0, 4)
  : []

const globalAdvertiserResults = globalSearchMatches
  .reduce((results, item) => {
    if (!item.user_id) return results

    const alreadyAdded = results.some(
      (existing) =>
        String(existing.user_id) === String(item.user_id)
    )

    if (!alreadyAdded) results.push(item)

    return results
  }, [])
  .slice(0, 4)

const hasGlobalSearchResults =
  globalServiceResults.length > 0 ||
  globalItemResults.length > 0 ||
  globalCategoryResults.length > 0 ||
  globalAdvertiserResults.length > 0
const normalizeLocation = (value) => {
  return (value || '')
    .trim()
    .replace(/[־–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
}


// חישוב מרחק בקילומטרים בין שתי נקודות GPS
const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const toRadians = (degrees) => (degrees * Math.PI) / 180

  const earthRadiusKm = 6371

  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return earthRadiusKm * c
}



const getListingDistance = (item) => {
  if (!userLocation || !item) return null

  const isRequest = ['request', 'item_request'].includes(
    item.listing_type
  )

  const latitude = isRequest
    ? item.advertiser_latitude
    : item.service_location_is_precise === true
      ? item.latitude
      : null

  const longitude = isRequest
    ? item.advertiser_longitude
    : item.service_location_is_precise === true
      ? item.longitude
      : null

  if (latitude == null || longitude == null) return null

  return calculateDistanceKm(
    userLocation.latitude,
    userLocation.longitude,
    Number(latitude),
    Number(longitude)
  )
}




const filteredAdminListings = listings.filter((listing) => {
  const search = allListingsSearch.trim().toLowerCase()

  if (!search) return true

  const categories = Array.isArray(listing.categories)
    ? listing.categories
    : []

  return [
    listing.title,
    listing.advertiser_name,
    listing.contact_name,
    listing.location,
    listing.category,
    ...categories
  ].some((value) =>
    String(value || '').toLowerCase().includes(search)
  )
})




const displayedListings = baseListings
  .filter((item) =>
    currentView === 'my-listings' || item.is_paused !== true
  )
  .filter((item) => {
    const search = searchTerm.trim().toLowerCase()

const itemCategories =
  Array.isArray(item.categories) && item.categories.length > 0
    ? item.categories
    : [item.category]

const matchesSearch =
  !search ||
  (item.title || '').toLowerCase().includes(search) ||
  (item.description || '').toLowerCase().includes(search) ||
  itemCategories.some((category) =>
    (category || '').toLowerCase().includes(search)
  ) ||
  (item.location || '').toLowerCase().includes(search)

const matchesType =
  listingTypeFilter === 'all' ||
  item.listing_type === listingTypeFilter

const matchesCategory =
  categoryFilter === 'all' ||
  itemCategories.includes(categoryFilter)

    const matchesServiceLevel =
      listingTypeFilter !== 'offer' ||
      serviceLevelFilter === 'all' ||
      item.service_level === serviceLevelFilter

    const matchesItemCondition =
      categoryFilter !== 'חפצים' ||
      itemConditionFilter === 'all' ||
      item.item_condition === itemConditionFilter
    const matchesLocation =
  locationFilter === 'all' ||
  normalizeLocation(item.location) === normalizeLocation(locationFilter)

    const listingDistance = getListingDistance(item)

    const matchesNearby =
      !nearbyOnly ||
      allCountry ||
      (
        listingDistance != null &&
        listingDistance <= locationRadius
      )

      const hasImage =
  Boolean(item.image_url) ||
  (
    Array.isArray(item.image_urls) &&
    item.image_urls.some((url) => Boolean(url))
  )

const matchesImage =
  imageFilter === 'all' ||
  (imageFilter === 'with' && hasImage) ||
  (imageFilter === 'without' && !hasImage)

    return (
  matchesSearch &&
  matchesType &&
  matchesCategory &&
  matchesServiceLevel &&
  matchesItemCondition &&
  matchesLocation &&
  matchesNearby &&
  matchesImage
)
  })
  .sort((a, b) => {
  const now = new Date()

  const aFeatured =
    a.is_featured === true &&
    a.featured_until &&
    new Date(a.featured_until) > now

  const bFeatured =
    b.is_featured === true &&
    b.featured_until &&
    new Date(b.featured_until) > now

  // מודעות מודגשות תמיד נשארות בראש
  if (aFeatured && !bFeatured) return -1
  if (!aFeatured && bFeatured) return 1

  // מיון לפי מרחק
  if (sortByDistance && userLocation) {
    const distanceA = getListingDistance(a)
    const distanceB = getListingDistance(b)

    if (distanceA === null && distanceB === null) return 0
    if (distanceA === null) return 1
    if (distanceB === null) return -1

    return distanceA - distanceB
  }

  // מיון לפי תאריך
  const dateA = new Date(a.created_at).getTime()
  const dateB = new Date(b.created_at).getTime()

  if (listingSort === 'oldest') {
    return dateA - dateB
  }

  // ברירת מחדל: החדשות ביותר קודם
  return dateB - dateA
})


const homeCardOrder = (() => {
  const order = new Map()
  const now = Date.now()

  const isActiveFeatured = (item) =>
    item.is_featured === true &&
    item.featured_until &&
    new Date(item.featured_until).getTime() > now

  const dateValue = (item) => {
    const value = new Date(item.created_at || 0).getTime()
    return Number.isFinite(value) ? value : 0
  }

  const featured = displayedListings.filter(isActiveFeatured)
  let orderedCards

  if (currentView !== 'home') {
    orderedCards = displayedListings.map((item) => ({
      key: String(item.id),
      item,
    }))
  } else if (sortByDistance && userLocation) {
    const regular = displayedListings.filter(
      (item) => !isActiveFeatured(item)
    )

    orderedCards = [
      ...featured.map((item) => ({ key: String(item.id), item })),
      ...regular.map((item) => ({ key: String(item.id), item })),
      ...promotionalPages.map((page) => ({
        key: `promo-${page.id}`,
        item: page,
      })),
    ]
  } else if (
    (listingTypeFilter === 'offer' && serviceLevelFilter !== 'all') ||
    (categoryFilter === 'חפצים' && itemConditionFilter !== 'all')
  ) {
    const regular = displayedListings.filter(
      (item) => !isActiveFeatured(item)
    )

    orderedCards = [
      ...featured.map((item) => ({ key: String(item.id), item })),
      ...regular.map((item) => ({ key: String(item.id), item })),
      ...promotionalPages.map((page) => ({
        key: `promo-${page.id}`,
        item: page,
      })),
    ]
  } else {
    const remaining = [
      ...displayedListings
        .filter((item) => !isActiveFeatured(item))
        .map((item) => ({ key: String(item.id), item })),
      ...promotionalPages.map((page) => ({
        key: `promo-${page.id}`,
        item: page,
      })),
    ].sort((a, b) => {
      const difference = dateValue(a.item) - dateValue(b.item)
      return listingSort === 'oldest' ? difference : -difference
    })

    orderedCards = [
      ...featured.map((item) => ({ key: String(item.id), item })),
      ...remaining,
    ]
  }

  orderedCards.forEach((card, index) => order.set(card.key, index))
  return order
})()

const advertiserPageProfile = advertiserFilter
  ? listings.find(
      item => String(item.user_id) === String(advertiserFilter)
    )
  : null



const advertiserPageName =
  advertiserPageProfile?.advertiser_name || 'המפרסם'

const advertiserPageCount =
  advertiserPageProfile?.advertiser_listing_count || 0

const advertiserPageCreatedAt =
  advertiserPageProfile?.advertiser_created_at || null

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-slate-800 dir-rtl flex flex-col pb-[calc(66px+env(safe-area-inset-bottom))] sm:pb-0">
      {showInitialSplash && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 overflow-hidden bg-[#FFFFFF]"
          style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <video
            src="/splash-animation.webm"
            autoPlay
            muted
            playsInline
            preload="auto"
            aria-label="כסף כיס"
            className="w-[min(90vw,508px)] h-auto max-h-[62vh] object-contain"
          />
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-[#B8860B]">
            כסף כיס
          </div>
        </div>
      )}
      {/* סרגל עליון Header */}
      <header
  className="hidden sm:block sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm"
>
  <div className="w-full px-5 xl:px-8">


<div className="min-h-[88px] flex items-center justify-between gap-5">

  {/* =========================================
      צד ימין - לוגו + משתמש
      ========================================= */}
  <div className="flex items-center gap-3 sm:gap-5 min-w-0 shrink-0">

    {/* לוגו */}
<button
  type="button"
  onClick={() => setCurrentView('home')}
  className="group flex items-center gap-2 sm:gap-2.5 cursor-pointer min-w-0 shrink-0"
>


  <div className="block text-right leading-tight">
    <div className="text-4xl lg:text-[2.75rem] font-semibold text-[#B8860B] tracking-tight whitespace-nowrap">
      כסף כיס
    </div>
  </div>
</button>




{/* =========================================
    חיפוש במובייל
    ========================================= */}
<div className="flex-1 min-w-0 sm:hidden">
  {mobileSearchOpen ? (
    <div className="relative w-full">
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        autoFocus
        placeholder="חיפוש..."
        className="w-full h-10 rounded-2xl border border-white/40 bg-white text-sm text-slate-800 pr-9 pl-8 outline-none focus:border-white focus:ring-2 focus:ring-white/30 shadow-sm"
      />

      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
        🔍
      </span>

      {searchTerm && (
        <button
          type="button"
          onClick={() => setSearchTerm('')}
          className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          aria-label="נקה חיפוש"
        >
          ×
        </button>
      )}
    </div>
  ) : (
    <button
  type="button"
  onClick={() => {
    setMobileSearchOpen(true)

    setTimeout(() => {
      document
        .getElementById('search-filters-section')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
    }, 50)
  }}
  className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
  title="חיפוש"
  aria-label="חיפוש"
>
  <span className="text-xl">
    🔍
  </span>
</button>
  )}
</div>





    {/* =========================================
        משתמש מחובר
        ========================================= */}
    {user ? (
      <div className="relative shrink-0">

        <details className="relative">

          {/* תמונת המשתמש - לחיצה פותחת תפריט */}
          <summary
  className="list-none cursor-pointer outline-none select-none"
  title="תפריט המשתמש"
>
  <div className="relative group">

    <div className="p-[2px] rounded-full bg-slate-200 shadow-sm group-hover:bg-slate-300 group-hover:scale-105 transition-all duration-200">

      {user.user_metadata?.avatar_url ? (
        <img
          src={user.user_metadata.avatar_url}
          alt="Profile"
          className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-white"
          onError={(e) => {
            console.error(
              'Avatar image failed to load:',
              e.currentTarget.src
            )

            e.currentTarget.style.display = 'none'

            const fallback = e.currentTarget.nextElementSibling

            if (fallback) {
              fallback.style.display = 'flex'
            }
          }}
        />
      ) : null}

      <div
        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-slate-700 text-white items-center justify-center font-bold text-xs sm:text-sm border-2 border-white ${
          user.user_metadata?.avatar_url ? 'hidden' : 'flex'
        }`}
      >
        {user.email?.charAt(0).toUpperCase()}
      </div>

    </div>

    {/* נקודת סטטוס */}
    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-emerald-500 rounded-full border-2 border-white shadow-sm" />

  </div>
</summary>


          {/* =========================================
              תפריט המשתמש
              ========================================= */}
          <div
  className="fixed inset-0 z-[100] h-dvh w-screen overflow-y-auto bg-white text-slate-900"
  dir="rtl"
>
            <button
              type="button"
              onClick={(e) => e.currentTarget.closest('details')?.removeAttribute('open')}
              aria-label="Close account menu"
              className="absolute left-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>

            {/* פרטי המשתמש */}
            <div className="px-4 py-4 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">

              <div className="flex items-center gap-3">

                <div className="p-[2px] rounded-full bg-gradient-to-br from-blue-400 to-slate-300 shrink-0">

                  {(
                    user.user_metadata?.avatar_url ||
                    user.user_metadata?.picture ||
                    user.identities?.[0]?.identity_data?.avatar_url ||
                    user.identities?.[0]?.identity_data?.picture
                  ) ? (
                    <img
                      src={
                        user.user_metadata?.avatar_url ||
                        user.user_metadata?.picture ||
                        user.identities?.[0]?.identity_data?.avatar_url ||
                        user.identities?.[0]?.identity_data?.picture
                      }
                      alt="Profile"
                      className="w-16 h-16 rounded-full object-cover border-2 border-white"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg border-2 border-white">
                      {user.email?.charAt(0).toUpperCase()}
                    </div>
                  )}

                </div>

                <div className="min-w-0">

                  <div className="font-extrabold text-slate-900 text-lg">
                    {user.user_metadata?.full_name ||
                      user.user_metadata?.name ||
                      'המשתמש שלי'}
                  </div>

                  <div className="text-sm text-slate-500 truncate mt-0.5">
                    {user.email}
                  </div>

                  <div className="flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-blue-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    מחובר
                  </div>

                </div>

              </div>

            </div>


            {/* פעולות */}
            <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">



{/* איך זה עובד */}
<button
  type="button"
  onClick={(e) => {
    e.currentTarget
      .closest('details')
      ?.removeAttribute('open')

    setIsHowItWorksOpen(true)
  }}
  className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-slate-800 hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition"
>
  <span className="w-11 h-11 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center text-2xl">
    ❓
  </span>

  <span className="flex-1">
    איך זה עובד?
  </span>

  <span className="text-slate-300">
    ‹
  </span>
</button>



              {/* המודעות שלי */}
                            {/* מודעות שאהבתי */}
                            <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.closest('details')?.removeAttribute('open')
                  setCurrentView(currentView === 'my-listings' ? 'home' : 'my-listings')
                }}
                className={`w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right transition ${
                  currentView === 'my-listings'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
                  ▤
                </span>
                <span className="flex-1">המודעות שלי</span>
                <span className="text-slate-300">‹</span>
              </button>
<button
                type="button"
                onClick={(e) => {
                  e.currentTarget.closest('details')?.removeAttribute('open')
                  setCurrentView(currentView === 'liked' ? 'home' : 'liked')
                }}
                className={`w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right transition ${
                  currentView === 'liked'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="relative w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
                  ❤️
                  {likedListingIds.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-500 text-white text-[8px] font-extrabold flex items-center justify-center">
                      {likedListingIds.length > 99 ? '99+' : likedListingIds.length}
                    </span>
                  )}
                </span>
                <span className="flex-1">מודעות שאהבתי</span>
                <span className="text-slate-300">‹</span>
              </button>

              {/* מועדפים אישיים */}
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.closest('details')?.removeAttribute('open')
                  setCurrentView(currentView === 'favorites' ? 'home' : 'favorites')
                }}
                className={`w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right transition ${
                  currentView === 'favorites'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="relative w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
                  ⭐
                  {favoriteListings.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-500 text-white text-[8px] font-extrabold flex items-center justify-center">
                      {favoriteListings.length > 99 ? '99+' : favoriteListings.length}
                    </span>
                  )}
                </span>
                <span className="flex-1">מועדפים</span>
                <span className="text-slate-300">‹</span>
              </button>




{/* פרסום מודעה */}
<button
  type="button"
  onClick={(e) => {
    e.currentTarget
      .closest('details')
      ?.removeAttribute('open')

    handleOpenPublishModal()
  }}
  className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-[#1D4ED8] hover:bg-[#EFF6FF] transition"
>
  <span className="w-11 h-11 shrink-0 rounded-lg bg-[#EFF6FF] flex items-center justify-center text-blue-600 text-2xl">
    ➕
  </span>

  <span className="flex-1">
    פרסם מודעה
  </span>

  <span className="text-[#2563EB]">
    ‹
  </span>
</button>





              {/* מועדפים */}
              


              {/* הודעות */}
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget
                    .closest('details')
                    ?.removeAttribute('open')

                  setMessagesModalOpen(true)
                }}
                className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-slate-800 hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition"
              >
                <span className="relative w-11 h-11 shrink-0 rounded-lg bg-[#EFF6FF] flex items-center justify-center text-2xl">
                  💬

                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[8px] font-extrabold flex items-center justify-center">
                      {unreadMessagesCount > 99
                        ? '99+'
                        : unreadMessagesCount}
                    </span>
                  )}
                </span>

                <span className="flex-1">
                  הודעות
                </span>

                <span className="text-slate-300">
                  ‹
                </span>
              </button>


              {/* ניהול - אדמין */}
              {isAdmin && (
                <button
                  type="button"
                  onClick={async (e) => {
                    e.currentTarget
                      .closest('details')
                      ?.removeAttribute('open')

                    setShowReportsAdmin(true)
                    await fetchReports()
                  }}
                  className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-blue-700 hover:bg-blue-50 transition"
                >
                  <span className="w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
                    🚨
                  </span>

                  <span className="flex-1">
                    ניהול דיווחים
                  </span>

                  <span className="text-blue-200">
                    ‹
                  </span>
                </button>
              )}




{isAdmin && (
  <button
    type="button"
    onClick={(e) => {
      e.currentTarget
        .closest('details')
        ?.removeAttribute('open')

      setShowFeaturedAdmin(true)
    }}
    className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-blue-700 hover:bg-blue-50 transition"
  >
    <span className="w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
      ⭐
    </span>

    <span className="flex-1">
      ניהול מודעות
    </span>

    <span className="text-blue-200">
      ›
    </span>
  </button>
)}




{isAdmin && (
  <button
    type="button"
    onClick={async (e) => {
      e.currentTarget.closest('details')?.removeAttribute('open')
      await fetchListings()
      setShowAllListingsAdmin(true)
    }}
    className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-blue-700 hover:bg-blue-50 transition"
  >
    <span className="w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
      📋
    </span>

    <span className="flex-1">
      ניהול כל המודעות
    </span>

    <span className="text-blue-200">
      ›
    </span>
  </button>
)}

{isAdmin && (
  <a
    href="/%D7%A0%D7%99%D7%94%D7%95%D7%9C-%D7%A4%D7%A8%D7%A1%D7%95%D7%9E%D7%99%D7%9D"
    onClick={(e) => {
      e.currentTarget.closest('details')?.removeAttribute('open')
    }}
    className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-blue-700 hover:bg-blue-50 transition"
  >
    <span className="w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
      📣
    </span>
    <span className="flex-1">
      {"\u05e0\u05d9\u05d4\u05d5\u05dc \u05e4\u05e8\u05e1\u05d5\u05de\u05d9\u05dd"}
    </span>
    <span className="text-blue-200">›</span>
  </a>
)}






                          {/* החלפת תמונה */}
              <label
                className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-blue-700 hover:bg-blue-50 transition cursor-pointer"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpdateAvatar}
                  className="hidden"
                />
                <span className="w-11 h-11 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-2xl">
                  📷
                </span>
                <span className="flex-1">
                  החלף תמונת פרופיל
                </span>
              </label>

              {/* התנתקות */}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full h-full min-h-[84px] flex items-center gap-3 p-4 rounded-xl text-base font-bold text-right text-red-500 hover:bg-red-50 hover:text-red-600 transition"
              >
                <span className="w-11 h-11 shrink-0 rounded-lg bg-red-50 flex items-center justify-center text-2xl">
                  ↪
                </span>
                <span className="flex-1">
                  התנתקות
                </span>
              </button>
</div>
            


            

          </div>

        </details>

      </div>
    ) : (
  <div>
    {/* התחברות */}
    <button
  type="button"
  onClick={() => {
    setAuthMode('login')
    setIsAuthModalOpen(true)
  }}
  className="h-10 px-4 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all whitespace-nowrap"
>
  התחברות
</button>
  </div>
)}

  </div>


  {/* ניווט מרכזי */}
  <nav aria-label="ניווט ראשי" className="hidden xl:flex flex-1 items-center justify-center gap-2 min-w-0">
    <button type="button" onClick={() => document.getElementById('search-filters-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="px-4 py-2 rounded-xl text-base font-medium text-slate-700 hover:text-[#B45309] hover:bg-[#FFF3E0] whitespace-nowrap transition">
      חיפוש
    </button>
    <button type="button" onClick={() => document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="px-4 py-2 rounded-xl text-base font-medium text-slate-700 hover:text-[#B45309] hover:bg-[#FFF3E0] whitespace-nowrap transition">
      קטגוריות
    </button>
    <button type="button" onClick={() => document.getElementById('listings-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="px-4 py-2 rounded-xl text-base font-medium text-slate-700 hover:text-[#B45309] hover:bg-[#FFF3E0] whitespace-nowrap transition">
      כל המודעות
    </button>
    <a href="/מאמרים/" className="px-4 py-2 rounded-xl text-base font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 whitespace-nowrap transition">
      מאמרים
    </a>
  </nav>
  {/* =========================================
      צד שמאל - פעולות
      ========================================= */}
  <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">

    {/* איך זה עובד */}
    <button
      type="button"
      onClick={() => setIsHowItWorksOpen(true)}
      title="איך זה עובד?"
      className="hidden sm:flex h-10 px-3.5 rounded-xl items-center justify-center gap-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
    >
      <span className="text-base">
        ❓
      </span>

      <span className="hidden md:inline text-xs font-bold">
        איך זה עובד?
      </span>
    </button>


        {/* מועדפים */}
    {user && (
      <button
        type="button"
        onClick={() =>
          setCurrentView(
            currentView === 'favorites'
              ? 'home'
              : 'favorites'
          )
        }
        title="המועדפים שלי"
        aria-label="המועדפים שלי"
        className={`hidden sm:flex relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl items-center justify-center transition ${
          currentView === 'favorites'
            ? 'bg-emerald-50 text-emerald-700'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
      >
        <span className="text-base sm:text-lg leading-none">
          ⭐
        </span>

        {favoriteListings.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-amber-500 text-white text-[8px] font-extrabold flex items-center justify-center border-2 border-white">
            {favoriteListings.length > 99
              ? '99+'
              : favoriteListings.length}
          </span>
        )}
      </button>
    )}


    {/* הודעות */}
    {user && (
      <button
        type="button"
        onClick={() => setMessagesModalOpen(true)}
        title="הודעות"
        className="hidden sm:flex relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
      >
        <span className="text-base sm:text-lg leading-none">
          💬
        </span>

        {unreadMessagesCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[8px] font-extrabold flex items-center justify-center border-2 border-white">
            {unreadMessagesCount > 99
              ? '99+'
              : unreadMessagesCount}
          </span>
        )}
      </button>
    )}


    {/* המודעות שלי */}
    {user && (
      <button
        type="button"
        onClick={() =>
          setCurrentView(
            currentView === 'my-listings'
              ? 'home'
              : 'my-listings'
          )
        }
        title={
          currentView === 'my-listings'
            ? 'חזרה ללוח'
            : 'המודעות שלי'
        }
        className={`hidden sm:flex h-10 px-3 rounded-xl items-center gap-1.5 text-xs font-bold transition ${
          currentView === 'my-listings'
            ? 'bg-emerald-50 text-emerald-700'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
      >
        <span className="text-sm">
          {currentView === 'my-listings' ? '⌂' : '▤'}
        </span>

        <span>
          {currentView === 'my-listings'
            ? 'כל הלוח'
            : 'המודעות שלי'}
        </span>
      </button>
    )}


{/* פרסום מודעה */}
<button
  type="button"
  onClick={handleOpenPublishModal}
  className="kesefkis-publish-cta hidden sm:flex relative h-11 px-5 sm:px-6 rounded-xl bg-[#F5B942] hover:bg-[#E9A72E] active:scale-[0.98] text-[#183B2B] font-extrabold text-sm sm:text-base border border-[#E9A72E] transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
>
  <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-[#183B2B]/10 text-2xl sm:text-3xl leading-none font-bold">
    +
  </span>

  <span className="relative hidden min-[390px]:inline">
    פרסם
  </span>

  <span className="relative hidden sm:inline">
    מודעה
  </span>
</button>

  </div>

</div>


  </div>
</header>
    {/* התקנת האפליקציה */}
    {!isAppInstalled && (
      <div className="fixed bottom-[calc(66px+env(safe-area-inset-bottom)+12px)] right-4 z-[100] flex flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:right-5">
        {showInstallHelp && (
          <div dir="rtl" className="w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-orange-200 bg-white p-4 text-right shadow-2xl">
            <div className="mb-2 flex items-center justify-between gap-3">
              <strong className="text-base text-slate-900">התקנת כסף כיס</strong>
              <button
                type="button"
                onClick={() => setShowInstallHelp(false)}
                aria-label="סגירת הוראות ההתקנה"
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            {deferredPrompt ? (
              <p className="text-sm leading-6 text-slate-700">
                לחצו על כפתור ההתקנה כדי להוסיף את כסף כיס למסך הבית.
              </p>
            ) : isIOS ? (
              <p className="text-sm leading-6 text-slate-700">
                ב-Safari לחצו על כפתור השיתוף, בחרו ״הוספה למסך הבית״ ואז ״הוספה״.
              </p>
            ) : (
              <p className="text-sm leading-6 text-slate-700">
                פתחו את תפריט הדפדפן וחפשו ״התקנת האפליקציה״ או ״הוספה למסך הבית״. אם האפשרות לא מופיעה, נסו שוב לאחר שהאתר נטען במלואו.
              </p>
            )}
            {deferredPrompt && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="mt-3 w-full rounded-xl bg-[#D97706] px-4 py-2.5 font-bold text-white hover:bg-[#B45309]"
              >
                התקנה עכשיו
              </button>
            )}
          </div>
        )}

        
        <button
          type="button"
          onClick={async () => {
            if (deferredPrompt) {
              await handleInstallApp()
            } else {
              setShowInstallHelp((value) => !value)
            }
          }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D97706] text-2xl font-bold text-white shadow-lg shadow-orange-900/25 ring-1 ring-orange-700/30 transition-transform hover:scale-105 hover:bg-[#B45309]"
          aria-label="התקנת אפליקציית כסף כיס"
          title="התקנת האפליקציה"
        >
          <span aria-hidden="true">↓</span>
        </button>
      </div>
    )}

    {showScrollTop && (
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-[calc(66px+env(safe-area-inset-bottom)+12px)] left-4 z-[100] flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-lg transition-transform hover:scale-105 hover:bg-slate-50 sm:bottom-24 sm:left-auto sm:right-5"
        aria-label="חזרה לראש העמוד"
        title="חזרה לראש העמוד"
      >
        <span aria-hidden="true" className="text-2xl leading-none">↑</span>
      </button>
    )}

      {/* Mobile app-style control bar */}
      <nav
        aria-label="Mobile controls"
        className="sm:hidden sticky top-0 z-40 w-full bg-white"
      >
        <div className="grid grid-cols-3 h-[66px]">
          <button
            type="button"
            aria-expanded={showMobileSearchFilters}
            onClick={() => {
              const next = !showMobileSearchFilters
              setShowMobileSearchFilters(next)
              if (next) {
                setShowMobileCategories(false)
                setShowMobileLocationSort(false)
                setTimeout(() => {
                  document.getElementById("search-filters-section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                  })
                }, 80)
              }
            }}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-bold border-l border-slate-200 transition-colors ${
              showMobileSearchFilters ? "text-[#2563EB]" : "text-slate-600"
            }`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[21px] h-[21px]">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <span>&#x05D7;&#x05D9;&#x05E4;&#x05D5;&#x05E9; &#x05D5;&#x05E1;&#x05D9;&#x05E0;&#x05D5;&#x05DF;</span>
          </button>

          <button
            type="button"
            aria-expanded={showMobileCategories}
            onClick={() => {
              const next = !showMobileCategories
              setShowMobileCategories(next)
              if (next) {
                setShowMobileSearchFilters(false)
                setShowMobileLocationSort(false)
                setTimeout(() => {
                  document.getElementById("search-filters-section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                  })
                }, 80)
              }
            }}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-bold border-l border-slate-200 transition-colors ${
              showMobileCategories ? "text-[#2563EB]" : "text-slate-600"
            }`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[21px] h-[21px]">
              <rect x="3" y="3" width="7" height="7" rx="0.5" />
              <rect x="14" y="3" width="7" height="7" rx="0.5" />
              <rect x="3" y="14" width="7" height="7" rx="0.5" />
              <rect x="14" y="14" width="7" height="7" rx="0.5" />
            </svg>
            <span>&#x05E7;&#x05D8;&#x05D2;&#x05D5;&#x05E8;&#x05D9;&#x05D5;&#x05EA;</span>
          </button>

          <button
            type="button"
            aria-expanded={showMobileLocationSort}
            onClick={() => {
              const next = !showMobileLocationSort
              setShowMobileLocationSort(next)
              if (next) {
                setShowMobileSearchFilters(false)
                setShowMobileCategories(false)
                setTimeout(() => {
                  document.getElementById("search-filters-section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                  })
                }, 80)
              }
            }}
            className={`flex flex-col items-center justify-center gap-1 text-xs font-bold transition-colors ${
              showMobileLocationSort ? "text-[#2563EB]" : "text-slate-600"
            }`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[21px] h-[21px]">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>&#x05DE;&#x05D9;&#x05E7;&#x05D5;&#x05DD; &#x05D5;&#x05DE;&#x05D9;&#x05D5;&#x05DF;</span>
          </button>
        </div>
      </nav>


      {/* אזור מרכזי */}
<main key={currentView} className="mobile-screen-enter w-full min-w-0 max-w-6xl mx-auto px-4 pt-0 sm:pt-8">

  {/* =========================================================
    HERO - כסף כיס
    ========================================================= */}
{(currentView === 'home' ||
  currentView === 'my-listings' ||
  currentView === 'favorites' ||
  currentView === 'liked' ||
  isAdvertiserPage) && (
  <section className={`relative -mx-4 mb-0 overflow-hidden sm:overflow-visible rounded-none border-0 bg-white shadow-none sm:mx-0 sm:mb-8 sm:rounded-none sm:border-0 sm:shadow-none sm:-mt-8 ${
  ''
}` }>

    {/* פס צבע עליון */}


    {/* דף הבית */}
    {currentView === 'home' ? (

  /* =====================================================
     HERO - דף הבית
     ===================================================== */
  <div className="relative overflow-hidden sm:overflow-visible">

  {/* =====================================================
      מובייל - תמונה מעל התוכן
  ===================================================== */}
  <div className="hidden">

    {/* תמונה */}
    <div className="relative h-[240px] overflow-hidden">
      <img
        src="/hero-kesefkis.png"
        alt="כסף כיס - עבודות, שירותים ופריטים מקומיים"
        className="w-full h-full object-cover object-[68%_center]"
      />
    </div>

    {/* תוכן מתחת לתמונה */}
    <div className="bg-[#FFF8ED] px-5 py-5 text-right">

      <div className="inline-flex items-center gap-2 mb-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
        <span className="w-2 h-2 rounded-full bg-amber-500" />
        לוח עבודות, שירותים ופריטים מקומיים
      </div>

      <h1 className="text-3xl font-extrabold text-[#173B3A] leading-tight mb-2">סוגרים פינה בשכונה.</h1>

      <p className="text-sm text-slate-700 leading-relaxed font-medium">עבודות קטנות, שירותים ופריטים — קרוב לבית.</p>

      <div className="mt-4 flex gap-2">

        <button
          type="button"
          onClick={handleOpenPublishModal}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-white font-bold text-sm shadow-[0_4px_14px_rgba(217,119,6,0.25)] transition-all duration-200"
        >
          <span className="text-xl leading-none font-normal">
            +
          </span>

          <span>
            צור מודעה
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            document.getElementById('listings-section')?.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            })
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-amber-300 text-slate-700 hover:text-amber-700 font-bold text-sm transition-all duration-200"
        >
          <span>
            מצא עבודות
          </span>

          <span className="text-base">
            ↓
          </span>
        </button>

      </div>

    </div>

  </div>


  {/* =====================================================
      מחשב / טאבלט - Hero רחב
  ===================================================== */}
<div className="relative w-screen sm:w-[calc(100vw-16px)] max-w-none [margin-inline-start:calc(50%_-_50vw)] sm:[margin-inline-start:calc(50%_-_50vw+8px)] overflow-visible min-h-[380px] lg:min-h-[420px] rounded-none border-y border-amber-300 bg-gradient-to-br from-amber-300 via-rose-300 to-teal-300 shadow-xl">

    {/* תוכן */}
    <div className="relative z-10 min-h-[380px] lg:min-h-[420px] flex items-center justify-center text-center">

      <div className="w-full max-w-4xl mx-auto px-5 py-10 sm:px-8 lg:px-12 text-center">

        <div className="inline-flex items-center gap-2 mb-2.5 px-3 py-1.5 rounded-full bg-white/85 border border-amber-200 text-amber-700 text-xs sm:text-sm font-bold backdrop-blur-sm shadow-sm">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          לוח עבודות, שירותים ופריטים מקומיים
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#173B3A] leading-tight mb-2">סוגרים פינה בשכונה.</h1>

        <p className="text-sm sm:text-base lg:text-lg text-slate-700 leading-relaxed font-medium max-w-xl">עבודות קטנות, שירותים ופריטים — קרוב לבית.</p>

        <div id="kesefkis-global-search-wrap" className="mt-8 mx-auto w-full max-w-2xl relative">

  <label
    htmlFor="kesefkis-global-search"
    className="block mb-3 text-sm font-bold text-slate-700 text-center"
  >
    חיפוש בכל הלוח
  </label>

  <div className="flex items-center gap-3 rounded-full border border-amber-200 bg-white px-6 py-4 shadow-lg transition focus-within:border-amber-400 focus-within:ring-4 focus-within:ring-amber-100">

    <span
      aria-hidden="true"
      className="text-2xl text-amber-600"
    >
      ⌕
    </span>

    <input
      id="kesefkis-global-search"
      type="search"
      value={globalSearchTerm}
      onFocus={() => setShowGlobalSearchResults(true)}
      onChange={(event) => {
        setGlobalSearchTerm(event.target.value)
        setShowGlobalSearchResults(true)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setShowGlobalSearchResults(false)
          event.currentTarget.blur()
        }
      }}
      placeholder={globalSearchPlaceholder}
      autoComplete="off"
      className="w-full min-w-0 bg-transparent text-right text-base font-medium text-slate-800 outline-none placeholder:text-slate-400"
      aria-label="חיפוש שירותים, פריטים, קטגוריות ומפרסמים"
      aria-expanded={
        showGlobalSearchResults && Boolean(globalSearchTerm.trim())
      }
      aria-controls="kesefkis-global-search-results"
    />

    {globalSearchTerm && (
      <button
        type="button"
        onClick={() => {
          setGlobalSearchTerm('')
          setShowGlobalSearchResults(false)
        }}
        className="shrink-0 rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100"
        aria-label="נקה חיפוש"
      >
        ✕
      </button>
    )}

  </div>

  {showGlobalSearchResults && globalSearchTerm.trim() && (
    <div
      id="kesefkis-global-search-results"
      className="absolute left-0 right-0 top-full z-[100] mt-3 max-h-[65vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-right shadow-2xl"
      dir="rtl"
    >

      {!hasGlobalSearchResults ? (
        <p className="py-4 text-sm font-medium text-slate-500">
          לא נמצאו תוצאות לחיפוש הזה.
        </p>
      ) : (
        <div className="space-y-4">

          {globalServiceResults.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-extrabold text-slate-800">
                שירותים
              </h3>

              <div className="space-y-1">
                {globalServiceResults.map((item) => (
                  <button
                    key={`service-${item.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedListing(item)
                      setShowGlobalSearchResults(false)
                      navigate(`/מודעה/${item.id}`)
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-right hover:bg-amber-50 transition"
                  >
                    <span className="block text-sm font-bold text-slate-800">
                      {item.title}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {item.listing_type === 'offer'
                        ? 'מציע שירות'
                        : 'מחפש שירות'}
                      {item.location ? ` · ${item.location}` : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {globalItemResults.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-extrabold text-slate-800">
                פריטים
              </h3>

              <div className="space-y-1">
                {globalItemResults.map((item) => (
                  <button
                    key={`item-${item.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedListing(item)
                      setShowGlobalSearchResults(false)
                      navigate(`/מודעה/${item.id}`)
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-right hover:bg-amber-50 transition"
                  >
                    <span className="block text-sm font-bold text-slate-800">
                      {item.title}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {item.listing_type === 'item_offer'
                        ? 'מציע פריט'
                        : 'מחפש פריט'}
                      {item.location ? ` · ${item.location}` : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {globalCategoryResults.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-extrabold text-slate-800">
                קטגוריות
              </h3>

              <div className="flex flex-wrap gap-2">
                {globalCategoryResults.map((category) => (
                  <button
                    key={`category-${category}`}
                    type="button"
                    onClick={() => {
                      const slug = category
                        .trim()
                        .replace(/\s+/g, '-')

                      setCategoryFilter(category)
                      setShowGlobalSearchResults(false)
                      navigate(`/קטגוריה/${slug}`)
                    }}
                    className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-800 hover:bg-amber-100 transition"
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          )}

          {globalAdvertiserResults.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-extrabold text-slate-800">
                מפרסמים
              </h3>

              <div className="space-y-1">
                {globalAdvertiserResults.map((item) => (
                  <button
                    key={`advertiser-${item.user_id}`}
                    type="button"
                    onClick={() => {
                      setShowGlobalSearchResults(false)
                      navigate(`/מפרסם/${item.user_id}`)
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-right hover:bg-amber-50 transition"
                  >
                    <span className="block text-sm font-bold text-slate-800">
                      {item.advertiser_name || item.contact_name || 'מפרסם'}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {item.advertiser_listing_count || 0} מודעות
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  )}

</div>


      </div>

    </div>

  </div>

</div>

) : isAdvertiserPage ? (

  <div className="relative px-5 py-8 sm:px-8 sm:py-10">

    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

      <div className="text-center md:text-right">

        <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-bold">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          פרופיל מפרסם
        </div>

        <div className="flex flex-col sm:flex-row items-center md:items-start gap-4">

          {advertiserPageProfile?.advertiser_avatar ? (

            <img
              src={advertiserPageProfile.advertiser_avatar}
              alt={advertiserPageName}
              className="w-16 h-16 shrink-0 rounded-2xl object-cover border-2 border-white shadow-sm"
            />

          ) : (

            <div className="w-16 h-16 shrink-0 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 text-2xl font-extrabold">
              {(advertiserPageName || 'מ')
                .charAt(0)
                .toUpperCase()}
            </div>

          )}

          <div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
              המודעות של {advertiserPageName}
            </h1>

            <div className="flex flex-col sm:flex-row items-center md:items-start gap-2 sm:gap-5 text-sm sm:text-base text-slate-600">

              <span className="font-medium">
                📋 {advertiserPageCount}{' '}
                {advertiserPageCount === 1
                  ? 'מודעה'
                  : 'מודעות'}
              </span>

              <span className="font-medium">
                📅 פעיל באתר מאז{' '}
                {advertiserPageCreatedAt
                  ? new Date(
                      advertiserPageCreatedAt
                    ).toLocaleDateString('he-IL', {
                      month: 'long',
                      year: 'numeric'
                    })
                  : 'לא ידוע'}
              </span>

            </div>

          </div>

        </div>

      </div>

      <button
        type="button"
        onClick={() => {
  setCurrentView('home')
  setScrollToListings(true)
  navigate('/')
}}
        className="self-center md:self-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-700 shadow-sm hover:border-[#D97706] hover:text-[#B45309] hover:bg-[#FFF3E0] transition-colors"
      >
        <span className="text-lg">
          ←
        </span>
        חזרה לכל המודעות
      </button>

    </div>

  </div>

) : currentView === 'favorites' ? (

      <div className="relative w-[calc(100vw-16px)] max-w-none [margin-inline-start:calc(50%_-_50vw+8px)] overflow-hidden min-h-[220px] sm:min-h-[260px] lg:min-h-[300px] rounded-none border-y border-emerald-200 bg-gradient-to-br from-emerald-100 via-white to-teal-100 shadow-sm">

        <div className="relative z-10 min-h-[220px] sm:min-h-[260px] lg:min-h-[300px] flex flex-col items-center justify-center text-center px-5 py-10">

          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-white/80 text-3xl text-emerald-600 shadow-sm">
            ★
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#173B3A] mb-3">
            המועדפים שלי
          </h1>

          <p className="max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed font-medium text-slate-600">
            כל המודעות ששמרת במקום אחד, כדי שיהיה לך קל לחזור אליהן.
          </p>

          <div className="mt-4 rounded-full border border-emerald-200 bg-white/75 px-4 py-1.5 text-sm font-bold text-emerald-800">
            {baseListings.length} מודעות שמורות
          </div>

        </div>
      </div>

) : (

      /* =====================================================
         מצב רגיל: המודעות שלי / המודעות שאהבתי
         ===================================================== */
      <>
      {currentView === 'liked' && (
        <div className="relative w-[calc(100vw-16px)] max-w-none [margin-inline-start:calc(50%_-_50vw+8px)] overflow-hidden min-h-[220px] sm:min-h-[260px] lg:min-h-[300px] rounded-none border-y border-pink-200 bg-gradient-to-br from-pink-100 via-fuchsia-50 to-violet-100 shadow-sm">

          <div className="relative z-10 min-h-[260px] lg:min-h-[300px] flex flex-col items-center justify-center text-center px-5 py-10">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-200 bg-white/80 text-3xl text-pink-600 shadow-sm">
              &#x2764;
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#57345F] mb-3">
              &#x05D4;&#x05DE;&#x05D5;&#x05D3;&#x05E2;&#x05D5;&#x05EA; &#x05E9;&#x05D0;&#x05D4;&#x05D1;&#x05EA;&#x05D9;
            </h1>

            <p className="max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed font-medium text-slate-600">
              &#x05DB;&#x05DC; &#x05D4;&#x05DE;&#x05D5;&#x05D3;&#x05E2;&#x05D5;&#x05EA; &#x05E9;&#x05E1;&#x05D9;&#x05DE;&#x05E0;&#x05EA; &#x05D1;&#x05DE;&#x05E7;&#x05D5;&#x05DD; &#x05D0;&#x05D7;&#x05D3; &#x2014; &#x05DB;&#x05D3;&#x05D9; &#x05E9;&#x05EA;&#x05D5;&#x05DB;&#x05DC; &#x05DC;&#x05D7;&#x05D6;&#x05D5;&#x05E8; &#x05D1;&#x05E7;&#x05DC;&#x05D5;&#x05EA; &#x05DC;&#x05DE;&#x05D4; &#x05E9;&#x05DE;&#x05E6;&#x05D0; &#x05D7;&#x05DF; &#x05D1;&#x05E2;&#x05D9;&#x05E0;&#x05D9;&#x05DA;.
            </p>

            <div className="mt-4 rounded-full border border-pink-200 bg-white/75 px-4 py-1.5 text-sm font-bold text-pink-800">
              {baseListings.length} &#x05DE;&#x05D5;&#x05D3;&#x05E2;&#x05D5;&#x05EA; &#x05E9;&#x05D0;&#x05D4;&#x05D1;&#x05EA;
            </div>

          </div>
        </div>
      )}

      {currentView === 'my-listings' && (
        <div className="relative w-[calc(100vw-16px)] max-w-none [margin-inline-start:calc(50%_-_50vw+8px)] overflow-hidden min-h-[220px] sm:min-h-[260px] lg:min-h-[300px] rounded-none border-y border-sky-200 bg-gradient-to-br from-sky-100 via-indigo-50 to-violet-100 shadow-sm">

          <div className="relative z-10 min-h-[260px] lg:min-h-[300px] flex flex-col items-center justify-center text-center px-5 py-10">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200 bg-white/80 text-3xl text-sky-700 shadow-sm">
              &#x1F4C4;
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#173B3A] mb-3">
              &#x05D4;&#x05DE;&#x05D5;&#x05D3;&#x05E2;&#x05D5;&#x05EA; &#x05E9;&#x05E4;&#x05E8;&#x05E1;&#x05DE;&#x05EA;&#x05D9;
            </h1>

            <p className="max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed font-medium text-slate-600">
              &#x05DB;&#x05DC; &#x05D4;&#x05DE;&#x05D5;&#x05D3;&#x05E2;&#x05D5;&#x05EA; &#x05E9;&#x05DC;&#x05DA; &#x05D1;&#x05DE;&#x05E7;&#x05D5;&#x05DD; &#x05D0;&#x05D7;&#x05D3; &#x2014; &#x05E0;&#x05D9;&#x05D4;&#x05D5;&#x05DC; &#x05E7;&#x05DC; &#x05D5;&#x05E0;&#x05D5;&#x05D7; &#x05E9;&#x05DC; &#x05D4;&#x05E4;&#x05E8;&#x05E1;&#x05D5;&#x05DE;&#x05D9;&#x05DD; &#x05E9;&#x05DC;&#x05DA;.
            </p>

            <div className="mt-4 rounded-full border border-sky-200 bg-white/75 px-4 py-1.5 text-sm font-bold text-sky-800">
              {baseListings.length} &#x05DE;&#x05D5;&#x05D3;&#x05E2;&#x05D5;&#x05EA; &#x05E9;&#x05E4;&#x05E8;&#x05E1;&#x05DE;&#x05EA;
            </div>

          </div>
        </div>
      )}

      <div className={`relative overflow-hidden sm:min-h-[300px] lg:min-h-[360px] ${currentView === 'my-listings' || currentView === 'liked' ? 'hidden' : ''}`}>

  {/* תמונת Hero */}
  <img
    src={
      currentView === 'favorites'
        ? '/hero-favorites.png'
        : currentView === 'liked'
          ? '/ads-I-loved.png'
          : '/advertisements-I-published.png'
    }
    onError={(event) => {
      if (!event.currentTarget.src.endsWith('/hero-favorites.png')) {
        event.currentTarget.src = '/hero-favorites.png'
      }
    }}
    alt=""
    aria-hidden="true"
    className="sm:hidden relative w-full h-[220px] object-cover object-center"
  />
  <img
    src={
      currentView === 'favorites'
        ? '/hero-favorites.png'
        : currentView === 'liked'
          ? '/ads-I-loved.png'
          : '/advertisements-I-published.png'
    }
    onError={(event) => {
      if (!event.currentTarget.src.endsWith('/hero-favorites.png')) {
        event.currentTarget.src = '/hero-favorites.png'
      }
    }}
    alt=""
    aria-hidden="true"
    className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center"
  />

  {/* גרדיאנט לבן חזק באזור הטקסט */}
  <div
    className="hidden sm:block absolute inset-0"
    style={{
      background:
        'linear-gradient(to left, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.94) 30%, rgba(255,255,255,0.68) 45%, rgba(255,255,255,0.18) 62%, rgba(255,255,255,0) 76%)'
    }}
  />

  {/* שכבת ריכוך עדינה בתחתית */}
  <div className="hidden sm:block absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/35 to-transparent" />

  {/* תוכן */}
  <div className="relative z-10 bg-[#FFF8ED] px-5 py-5 sm:bg-transparent sm:px-8 sm:py-9 min-h-0 sm:min-h-[300px] lg:min-h-[360px] flex items-center">

  <div className="w-full md:w-[58%] text-right">

      {/* תג */}
      <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-red-50/95 border border-red-200 text-red-600 text-xs font-bold shadow-sm backdrop-blur-sm">

        <span className="w-2 h-2 rounded-full bg-red-500" />

        {currentView === 'favorites'
          ? 'המודעות ששמרת'
          : 'המודעות האישיות שלך'}

      </div>

      {/* כותרת */}
      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">
        {currentView === 'my-listings'
          ? 'המודעות שפרסמתי (' + baseListings.length + ')'
          : currentView === 'favorites'
            ? 'המועדפים שלי (' + baseListings.length + ')'
            : 'המודעות שאהבתי (' + baseListings.length + ')'}
</h2>

      {/* תיאור */}
      <p className="text-sm sm:text-lg text-slate-600 font-medium leading-relaxed max-w-xl mr-0 ml-auto">

        {currentView === 'my-listings'
          ? 'ניהול, עריכה ומחיקת המודעות האישיות שלך'
          : currentView === 'favorites'
            ? 'כל המודעות ששמרת כמועדפות במקום אחד'
            : 'כל המודעות שסימנת בלייק'}

      </p>

      {/* חזרה ללוח */}
      {currentView === 'my-listings' && (
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/95 border border-slate-200 text-sm font-bold text-slate-700 shadow-sm hover:border-[#D97706] hover:text-[#B45309] hover:bg-[#FFF3E0] transition-colors backdrop-blur-sm"
        >
          <span className="text-lg">
            ←
          </span>
          חזרה לכל הלוח
        </button>
      )}

    </div>

  </div>

</div>
      </>

    )}

  </section>
)}




















{/* KESefKIS-HOMEPAGE-PROMO-BANNER */}
{currentView === 'home' &&
  categoryFilter === 'all' &&
  locationFilter === 'all' &&
  !searchTerm.trim() && (
  <section
    dir="rtl"
    aria-label="פרסום מודעות בחינם והזדמנויות מקומיות"
    className="kesefkis-home-promo my-6 sm:my-8"
  >
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-blue-500" />
          הזדמנויות קטנות, קרוב לבית
        </div>

        <h2 className="mb-3 text-xl font-extrabold leading-relaxed text-slate-900 sm:text-2xl lg:text-3xl">
          יש לך משהו להציע? אולי למישהו קרוב יש בדיוק צורך בו.
        </h2>

        <p className="mb-3 text-sm font-bold leading-relaxed text-slate-700 sm:text-base">
          מפרסמים בחינם. מתחברים לאנשים קרובים. מרוויחים כסף בכיס.
        </p>

        <p className="mx-auto mb-5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
          מוצר יד שנייה, שירות קטן, עזרה לשכן או בקשה לעזרה – כל אחד יכול להציע משהו ולמצוא אנשים בסביבה שלו.
        </p>

        <p className="mb-5 text-sm font-extrabold text-slate-800">
          הפרסום בחינם – ההזדמנות שלך.
        </p>

        <button
          type="button"
          onClick={handleOpenPublishModal}
          className="kesefkis-home-promo-cta inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-800 px-7 py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
        >
          פרסמו מודעה בחינם
          <span aria-hidden="true">←</span>
        </button>

        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          KesefKis עשויה להציג פרסומות כדי לתמוך בהפעלת האתר. פרסום מודעות רגילות נשאר בחינם.
        </p>
      </div>
    </div>
  </section>
)}

{/* =========================================================
    בחירת סוג מודעה
========================================================= */}
{currentView === 'home' && (
  <div className="hidden md:block mb-4 border border-slate-200 bg-white p-5 shadow-sm rounded-none">
    <div className="text-sm font-extrabold text-slate-700 mb-3">
      סינון לפי סוג מודעה
    </div>

    <div className="grid grid-cols-5 gap-2.5">
      <button
        type="button"
        onClick={() => setListingTypeFilter('all')}
        className={`min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
          listingTypeFilter === 'all'
            ? 'bg-[#173B3A] border-[#173B3A] text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
        }`}
      >
        כל המודעות
      </button>

      <button
        type="button"
        onClick={() => setListingTypeFilter('offer')}
        className={`min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
          listingTypeFilter === 'offer'
            ? 'bg-[#D97706] border-[#D97706] text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-[#FFF3E0]'
        }`}
      >
        מציע שירות
      </button>

      <button
        type="button"
        onClick={() => setListingTypeFilter('request')}
        className={`min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
          listingTypeFilter === 'request'
            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-blue-50'
        }`}
      >
        מחפש שירות
      </button>

      <button
        type="button"
        onClick={() => setListingTypeFilter('item_offer')}
        className={`min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
          listingTypeFilter === 'item_offer'
            ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-orange-50'
        }`}
      >
        מציע פריט
      </button>

      <button
        type="button"
        onClick={() => setListingTypeFilter('item_request')}
        className={`min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
          listingTypeFilter === 'item_request'
            ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:bg-purple-50'
        }`}
      >
        מחפש פריט
      </button>
    </div>
  </div>
)}







{/* =====================================================
    חיפוש וסינון
    ===================================================== */}
{currentView === 'home' && (
  <div
  id="search-filters-section" className="bg-transparent md:rounded-none md:border md:border-slate-200 md:bg-white p-0 md:p-5 mb-0 md:mb-6 md:shadow-sm scroll-mt-28"
>
    <div className="md:hidden -mx-4 rounded-none border-0 bg-white shadow-none overflow-hidden">

      <div className="hidden px-4 py-4 border-b border-slate-100 bg-slate-50/70">
  <div className="text-lg font-extrabold text-slate-900">
    &#x05D7;&#x05D9;&#x05E4;&#x05D5;&#x05E9; &#x05D5;&#x05E1;&#x05D9;&#x05E0;&#x05D5;&#x05DF; &#x05DE;&#x05EA;&#x05E7;&#x05D3;&#x05DD;
  </div>
</div>

<div className="md:hidden">

      <button
        type="button"
        onClick={() => {
          const next = !showMobileSearchFilters
          setShowMobileSearchFilters(next)
          if (next) {
            setShowMobileCategories(false)
            setShowMobileLocationSort(false)
            setTimeout(() => {
              document.getElementById("search-filters-section")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
              })
            }, 80)
          }
        }}
        className="hidden w-full min-h-[58px] flex items-center justify-between gap-3 px-4 border-b border-slate-100 bg-white hover:bg-[#FFF3E0] transition text-right"
      >

        <div className="flex items-center gap-2.5 min-w-0">

          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
            🔎
          </span>

          <div className="min-w-0">

            <div className="text-base font-extrabold text-slate-900">
              חיפוש וסינון
            </div>

            <div className="text-xs text-slate-500 mt-0.5 truncate">
              חיפוש במודעות • מה אתה מחפש?
            </div>

          </div>

        </div>

        <div className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-emerald-700">

          {(
            searchTerm ||
            listingTypeFilter !== 'all' ||
            categoryFilter !== 'all' ||
            locationFilter !== 'all'
          ) && (
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          )}

          <span>
            {showMobileSearchFilters
              ? 'הסתר'
              : 'הצג אפשרויות'}
          </span>

          <span
            className={`text-slate-400 transition-transform duration-200 ${
              showMobileSearchFilters
                ? 'rotate-180'
                : ''
            }`}
          >
            ▼
          </span>

        </div>

      </button>


      {/* =================================================
          תוכן האקורדיון המשולב
          ================================================= */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          showMobileSearchFilters
            ? 'max-h-[1400px] opacity-100 mt-4 px-3 pb-3'
            : 'max-h-0 opacity-0'
        }`}
      >

        {/* =================================================
            חיפוש במודעות
            ================================================= */}
        <div className="mb-5">

          <label className="block text-sm font-bold text-slate-700 mb-2">
            🔎 חיפוש במודעות
          </label>

          <div className="relative">

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="חפש עבודה, שירות, קטגוריה או אזור..."
              className="w-full px-4 py-3.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-[#D97706] transition text-slate-800 placeholder:text-slate-400"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition"
                aria-label="נקה חיפוש"
                title="נקה חיפוש"
              >
                ×
              </button>
            )}

          </div>

        </div>


        {/* =================================================
            מה אתה מחפש?
            ================================================= */}
        <div className="mb-5">

          <div className="flex items-center justify-between gap-2 mb-2.5">

            <div>

              <div className="text-sm font-extrabold text-slate-800">
                מה אתה מחפש?
              </div>

              <div className="text-xs text-slate-500 mt-0.5">
                בחר סוג מודעה
              </div>

            </div>

            {listingTypeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setListingTypeFilter('all')}
                className="shrink-0 text-xs font-bold text-slate-500 hover:text-[#B45309] transition-colors"
              >
                הצג הכל
              </button>
            )}

          </div>


          <div className="grid grid-cols-2 gap-2.5">

            {/* כל המודעות */}
            <button
              type="button"
              onClick={() => setListingTypeFilter('all')}
              className={`min-h-[52px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
                listingTypeFilter === 'all'
                  ? 'bg-[#173B3A] border-[#173B3A] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              כל המודעות
            </button>


            {/* מציע שירות */}
            <button
              type="button"
              onClick={() => setListingTypeFilter('offer')}
              className={`min-h-[52px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
                listingTypeFilter === 'offer'
                  ? 'bg-[#D97706] border-[#D97706] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#D97706] hover:bg-[#FFF3E0]'
              }`}
            >
              מציע שירות
            </button>


            {/* מחפש שירות */}
            <button
              type="button"
              onClick={() => setListingTypeFilter('request')}
              className={`min-h-[52px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
                listingTypeFilter === 'request'
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              מחפש שירות
            </button>


            {/* מציע פריט */}
            <button
              type="button"
              onClick={() => setListingTypeFilter('item_offer')}
              className={`min-h-[52px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
                listingTypeFilter === 'item_offer'
                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300 hover:bg-orange-50'
              }`}
            >
              מציע פריט
            </button>


            {/* מחפש פריט */}
            <button
              type="button"
              onClick={() => setListingTypeFilter('item_request')}
              className={`min-h-[52px] px-3 py-3 rounded-xl border text-sm font-bold transition-all ${
                listingTypeFilter === 'item_request'
                  ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-purple-300 hover:bg-purple-50'
              }`}
            >
              מחפש פריט
            </button>

          </div>

        </div>


        {/* =================================================
            פילטרים
            ================================================= */}
        <div className="grid grid-cols-1 gap-3">

          {/* קטגוריה */}
          <div>

            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              קטגוריה
            </label>

            <div className="relative">

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value)
                }
                className={`w-full px-3 py-2.5 pr-10 border rounded-xl appearance-none focus:outline-none focus:ring-2 transition text-sm font-medium ${
                  categoryFilter === 'חפצים'
                    ? 'border-orange-300 bg-orange-50 text-orange-800 focus:ring-orange-200'
                    : 'border-slate-300 bg-slate-50 text-slate-700 focus:bg-white focus:ring-[#D97706]'
                }`}
              >

                <option value="all">
                  כל הקטגוריות
                </option>

                {categories.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category === 'חפצים'
                      ? '📦  חפצים'
                      : category}
                  </option>
                ))}

              </select>


              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">

                <svg
                  className="w-4 h-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>

              </div>


              {categoryFilter === 'חפצים' && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600 pointer-events-none">
                  📦
                </div>
              )}

            </div>

          </div>


          {/* אזור */}
          <div>

{categoryFilter === 'חפצים' ? (
  <div className="mb-3">
    <label className="block text-xs font-bold text-slate-600 mb-1.5">
      מצב המוצר
    </label>
    <select
      value={itemConditionFilter}
      onChange={(e) => setItemConditionFilter(e.target.value)}
      className="w-full px-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D97706]"
    >
      <option value="all">כל המצבים</option>
      <option value="new">חדש</option>
      <option value="used">משומש</option>
      <option value="defective">תקול או מקולקל</option>
    </select>
  </div>
) : listingTypeFilter === 'offer' ? (
  <div className="mb-3">
    <label className="block text-xs font-bold text-slate-600 mb-1.5">
      ניסיון ויכולת
    </label>
    <select
      value={serviceLevelFilter}
      onChange={(e) => setServiceLevelFilter(e.target.value)}
      className="w-full px-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D97706]"
    >
      <option value="all">כל רמות הניסיון</option>
      <option value="beginner">מתחיל / לומד</option>
      <option value="knowledgeable">בעל ידע ויכולת לעזור</option>
      <option value="experienced">מנוסה</option>
      <option value="professional">בעל מקצוע</option>
    </select>
  </div>
) : null}



            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              אזור
            </label>

            <div className="relative">

              <input
                type="text"
                value={
                  locationFilter === 'all'
                    ? ''
                    : locationFilter
                }
                onChange={(e) => {
                  setLocationFilter(e.target.value)
                }}
                placeholder="חפש עיר או יישוב..."
                autoComplete="off"
                className={`w-full px-3 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition text-sm font-medium ${
  locationFilter !== 'all' && locationFilter.trim()
    ? 'border-[#D97706] bg-[#FFF3E0] text-[#B45309] focus:ring-[#D97706]'
    : 'border-slate-300 bg-slate-50 text-slate-700 focus:bg-white focus:ring-[#D97706]'
}`}
              />


              {locationFilter !== 'all' &&
                locationFilter.trim().length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">

                    {israeliLocations
                      .filter((location) =>
                        location
                          .toLowerCase()
                          .includes(
                            locationFilter
                              .trim()
                              .toLowerCase()
                          )
                      )
                      .slice(0, 12)
                      .map((location) => (
                        <button
                          key={location}
                          type="button"
                          onClick={() =>
                            setLocationFilter(location)
                          }
                          className="w-full text-right px-4 py-3 text-sm text-slate-700 hover:bg-[#FFF3E0] hover:text-[#B45309] transition border-b border-slate-100 last:border-b-0"
                        >
                          📍 {location}
                        </button>
                      ))}


                    {israeliLocations.filter((location) =>
                      location
                        .toLowerCase()
                        .includes(
                          locationFilter
                            .trim()
                            .toLowerCase()
                        )
                    ).length === 0 && (
                      <div className="px-4 py-3 text-sm text-slate-500">
                        לא נמצא יישוב מתאים
                      </div>
                    )}

                  </div>
                )}


              {locationFilter === 'all' && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-sm">
                  כל האזורים
                </div>
              )}


              {locationFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() =>
                    setLocationFilter('all')
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center text-sm transition"
                  aria-label="נקה אזור"
                  title="נקה אזור"
                >
                  ×
                </button>
              )}

            </div>

          </div>

        </div>


        {/* =================================================
            שורת תוצאות
            ================================================= */}
        <div className="flex flex-col gap-3 mt-5 pt-4 border-t border-slate-100">

          <div className="text-sm text-slate-500">

            נמצאו{' '}

            <span className="font-extrabold text-slate-800">
              {displayedListings.length}
            </span>{' '}

            מודעות

          </div>


          {(searchTerm ||
            listingTypeFilter !== 'all' ||
            categoryFilter !== 'all' ||
            serviceLevelFilter !== 'all' ||
            itemConditionFilter !== 'all' ||
            locationFilter !== 'all') && (

            <button
              onClick={() => {
                setSearchTerm('')
                setListingTypeFilter('all')
                setCategoryFilter('all')
                setServiceLevelFilter('all')
                setItemConditionFilter('all')
                setLocationFilter('all')
              }}
              className="self-start text-sm font-bold text-red-500 hover:text-red-600 transition"
            >
              ✕ נקה סינון
            </button>

          )}

        </div>

      </div>

    </div>

<div className="md:hidden">

      <button
        type="button"
        onClick={() => {
          const next = !showMobileCategories
          setShowMobileCategories(next)
          if (next) {
            setShowMobileSearchFilters(false)
            setShowMobileLocationSort(false)
            setTimeout(() => {
              document.getElementById("search-filters-section")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
              })
            }, 80)
          }
        }}
        className="hidden w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white border-b border-slate-100 hover:bg-[#FFF3E0] transition"
      >

        <div className="flex items-center gap-2.5">

          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700">
            🧩
          </span>

          <div className="text-right">
            <div className="text-base font-extrabold text-slate-900">
              קטגוריות
            </div>

            <div className="text-xs text-slate-500 mt-0.5">
              מצאו עבודות, שירותים ופריטים לפי תחום
            </div>
          </div>

        </div>

        <div className="shrink-0 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
          <span>
            {showMobileCategories
              ? 'הסתר'
              : 'הצג קטגוריות'}
          </span>

          <span
            className={`text-xs transition-transform duration-200 ${
              showMobileCategories
                ? 'rotate-180'
                : ''
            }`}
          >
            ▼
          </span>
        </div>

      </button>

      {/* תוכן האקורדיון */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          showMobileCategories
            ? 'max-h-[2000px] opacity-100 mt-3'
            : 'max-h-0 opacity-0'
        }`}
      >

        <div className="bg-white rounded-2xl border border-slate-200 p-3">

          {/* כפתור הצגת כל הקטגוריות */}
          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all')
                navigate('/')
              }}
              className="w-full mb-3 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-[#FFF3E0] hover:text-[#B45309] hover:border-[#D97706] transition"
            >
              ↻ הצג את כל הקטגוריות
            </button>
          )}

          {/* רשימת קטגוריות */}
          <div className="grid grid-cols-2 gap-2.5">

            {categories.map((category) => {

              const slug = category
                .trim()
                .replace(/\s+/g, '-')

              const isActive = categoryFilter === category

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(category)
                    navigate(`/קטגוריה/${slug}`)
                  }}
                  className={`group min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold text-right transition-all duration-200 ${
                    isActive
  ? 'bg-[#D97706] border-[#D97706] text-white shadow-sm'
  : 'bg-white border-slate-200 text-slate-700 hover:border-[#D97706] hover:bg-[#FFF3E0] hover:text-[#B45309]'
                  }`}
                >

                  <span className="flex items-center justify-between gap-2">

                    <span className="truncate">
                      {category}
                    </span>

                    <span
                      className={`shrink-0 text-xs ${
                        isActive
                          ? 'text-emerald-100'
                          : 'text-slate-300 group-hover:text-emerald-400'
                      }`}
                    >
                      ←
                    </span>

                  </span>

                </button>
              )
            })}

          </div>

        </div>

      </div>

    </div>

<div className="md:hidden">

      <button
        type="button"
        onClick={() => {
          const next = !showMobileLocationSort
          setShowMobileLocationSort(next)
          if (next) {
            setShowMobileSearchFilters(false)
            setShowMobileCategories(false)
            setTimeout(() => {
              document.getElementById("search-filters-section")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
              })
            }, 80)
          }
        }}
        className="hidden w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-white border-b border-slate-100 hover:bg-cyan-50/30 transition"
      >

        <div className="flex items-center gap-2.5">

          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700">
            📍
          </span>

          <div className="text-right">

            <div className="text-base font-extrabold text-slate-900">
              מיקום ומיון
            </div>

            <div className="text-xs text-slate-500 mt-0.5">
              {userCity
                ? `המיקום שלי: ${userCity}`
                : 'מצאו מודעות קרובות ומיינו לפי תאריך'}
            </div>

          </div>

        </div>

        <div className="shrink-0 flex items-center gap-1.5 text-sm font-bold text-cyan-700">

          <span>
            {showMobileLocationSort
              ? 'הסתר'
              : 'הצג אפשרויות'}
          </span>

          <span
            className={`text-xs transition-transform duration-200 ${
              showMobileLocationSort
                ? 'rotate-180'
                : ''
            }`}
          >
            ▼
          </span>

        </div>

      </button>


      {/* תוכן האקורדיון */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          showMobileLocationSort
            ? 'max-h-[1200px] opacity-100 mt-3'
            : 'max-h-0 opacity-0'
        }`}
      >

        <div className="bg-white rounded-2xl border border-slate-200 p-4">

          {/* זיהוי מיקום */}
          <div className="flex justify-center">

            <button
              type="button"
              onClick={requestUserLocation}
              disabled={locationLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm shadow-sm hover:bg-[#FFF3E0] hover:text-[#B45309] hover:border-[#D97706] transition-all duration-200 disabled:opacity-60"
            >
              <span className="text-lg">
                📍
              </span>

              {locationLoading
                ? 'מזהה את המיקום...'
                : userCity
                  ? 'עדכן את המיקום שלי'
                  : 'מצא את המיקום שלי'}
            </button>

          </div>


          {/* מיקום שזוהה */}
          {userCity && (
            <div className="mt-3 pt-3 border-t border-slate-200">

              <div className="flex flex-col gap-2.5">

                <div className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                  <span>📍</span>

                  <span className="text-sm font-extrabold">
                    המיקום שלי: {userCity}
                  </span>
                </div>


                {/* הצגת מודעות באזור */}
                <button
                  type="button"
                  onClick={() => setNearbyOnly(!nearbyOnly)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 ${
                    nearbyOnly
  ? 'bg-[#D97706] text-white shadow-sm hover:bg-[#B45309]'
  : 'bg-white border border-slate-200 text-slate-700 hover:bg-[#FFF3E0] hover:border-[#D97706] hover:text-[#B45309]'
                  }`}
                >
                  {nearbyOnly
                    ? '📍 הצג מודעות באזור שלי'
                    : 'הצג מודעות באזור שלי'}
                </button>

              </div>

            </div>
          )}


          {/* מיון */}
          <div className="mt-4 pt-4 border-t border-slate-200">

            <div className="text-sm font-bold text-slate-600 mb-2">
              מיון מודעות
            </div>

            <div className="grid grid-cols-2 gap-2">

              {/* החדשות ביותר */}
              <button
                type="button"
                onClick={() => {
                  setSortByDistance(false)
                  setListingSort('newest')
                }}
                className={`px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  !sortByDistance && listingSort === 'newest'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                🕐 החדשות ביותר
              </button>


              {/* הישנות ביותר */}
              <button
                type="button"
                onClick={() => {
                  setSortByDistance(false)
                  setListingSort('oldest')
                }}
                className={`px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  !sortByDistance && listingSort === 'oldest'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                🕰️ הישנות ביותר
              </button>


              {/* הקרובות ביותר */}
              {userLocation && (
                <button
                  type="button"
                  onClick={() => {
                    setSortByDistance(true)
                  }}
                  className={`col-span-2 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    sortByDistance
  ? 'bg-[#D97706] text-white shadow-sm'
  : 'bg-white border border-slate-200 text-slate-700 hover:bg-[#FFF3E0] hover:border-[#D97706]'
                  }`}
                >
                  📍 הקרובות ביותר
                </button>
              )}

            </div>


            {/* רדיוס */}
            {nearbyOnly && userLocation && (
              <div className="mt-4">

                <div className="text-sm font-bold text-slate-600 mb-2">
                  רדיוס
                </div>

                <div className="w-full min-w-0">

                  <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-slate-600">רדיוס חיפוש</span>
                    <span className="text-base font-extrabold text-[#B45309]">
                      {allCountry ? 'כל הארץ' : `${locationRadius} ק"מ`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="1"
                    value={locationRadius}
                    disabled={allCountry}
                    onChange={(e) => {
                      setLocationRadius(Number(e.target.value))
                      setAllCountry(false)
                    }}
                    className="w-full accent-[#D97706] disabled:opacity-40"
                    aria-label="רדיוס חיפוש בקילומטרים"
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>1</span><span>10</span><span>20</span>
                    <span>30</span><span>40</span><span>50 ק"מ</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAllCountry(!allCountry)}
                    className={`w-full rounded-xl px-3 py-2 text-sm font-bold transition ${
                      allCountry
                        ? 'bg-[#D97706] text-white'
                        : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    כל הארץ
                  </button>
                </div>

                </div>

              </div>
            )}

          </div>


          {/* שגיאת מיקום */}
          {locationError && (
            <div className="flex justify-center mt-4">

              <div className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium text-center">
                <span>⚠️</span>
                <span>{locationError}</span>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>

    </div>


    {/* =================================================
        מובייל - אקורדיון משולב:
        חיפוש + סוג מודעה + סינון
        ================================================= */}



    {/* =================================================
        Desktop - החיפוש נשאר פתוח
        ================================================= */}
    <div className="hidden md:block">

      {/* חיפוש */}
      <div className="mb-5">

        <label className="block text-sm font-bold text-slate-700 mb-2">
          🔎 חיפוש במודעות
        </label>

        <div className="relative">

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="חפש עבודה, שירות, קטגוריה או אזור..."
            className="w-full px-4 py-3.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-[#D97706] transition text-slate-800 placeholder:text-slate-400"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition"
              aria-label="נקה חיפוש"
              title="נקה חיפוש"
            >
              ×
            </button>
          )}

        </div>

      </div>


      {/* פילטרים */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

        {/* קטגוריה */}
        <div>

          <label className="block text-xs font-bold text-slate-600 mb-1.5">
            קטגוריה
          </label>

          <div className="relative">

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
              className={`w-full px-3 py-2.5 pr-10 border rounded-xl appearance-none focus:outline-none focus:ring-2 transition text-sm font-medium ${
                categoryFilter === 'חפצים'
                  ? 'border-orange-300 bg-orange-50 text-orange-800 focus:ring-orange-200'
                  : 'border-slate-300 bg-slate-50 text-slate-700 focus:bg-white focus:ring-[#D97706]'
              }`}
            >

              <option value="all">
                כל הקטגוריות
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category === 'חפצים'
                    ? '📦  חפצים'
                    : category}
                </option>
              ))}

            </select>


            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">

              <svg
                className="w-4 h-4"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25-4.51a.75.75 0 01-1.08 1.04l-4.25-4.51a.75.75 0 01-1.08-1.06z"
                  clipRule="evenodd"
                />
              </svg>

            </div>


            {categoryFilter === 'חפצים' && (
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600 pointer-events-none">
                📦
              </div>
            )}

          </div>

        </div>


        {/* אזור */}
{categoryFilter === 'חפצים' ? (
  <div className="mb-3">
    <label className="block text-xs font-bold text-slate-600 mb-1.5">
      מצב המוצר
    </label>
    <select
      value={itemConditionFilter}
      onChange={(e) => setItemConditionFilter(e.target.value)}
      className="w-full px-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D97706]"
    >
      <option value="all">כל המצבים</option>
      <option value="new">חדש</option>
      <option value="used">משומש</option>
      <option value="defective">תקול או מקולקל</option>
    </select>
  </div>
) : listingTypeFilter === 'offer' ? (
  <div className="mb-3">
    <label className="block text-xs font-bold text-slate-600 mb-1.5">
      ניסיון ויכולת
    </label>
    <select
      value={serviceLevelFilter}
      onChange={(e) => setServiceLevelFilter(e.target.value)}
      className="w-full px-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D97706]"
    >
      <option value="all">כל רמות הניסיון</option>
      <option value="beginner">מתחיל / לומד</option>
      <option value="knowledgeable">בעל ידע ויכולת לעזור</option>
      <option value="experienced">מנוסה</option>
      <option value="professional">בעל מקצוע</option>
    </select>
  </div>
) : null}

        <div>

          <label className="block text-xs font-bold text-slate-600 mb-1.5">
            אזור
          </label>

          <div className="relative">

            <input
              type="text"
              value={
                locationFilter === 'all'
                  ? ''
                  : locationFilter
              }
              onChange={(e) => {
                setLocationFilter(e.target.value)
              }}
              placeholder="חפש עיר או יישוב..."
              autoComplete="off"
              className={`w-full px-3 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition text-sm font-medium ${
  locationFilter !== 'all' && locationFilter.trim()
    ? 'border-[#D97706] bg-[#FFF3E0] text-[#B45309] focus:ring-[#D97706]'
    : 'border-slate-300 bg-slate-50 text-slate-700 focus:bg-white focus:ring-[#D97706]'
}`}
            />


            {locationFilter !== 'all' &&
              locationFilter.trim().length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">

                  {israeliLocations
                    .filter((location) =>
                      location
                        .toLowerCase()
                        .includes(
                          locationFilter
                            .trim()
                            .toLowerCase()
                        )
                    )
                    .slice(0, 12)
                    .map((location) => (
                      <button
                        key={location}
                        type="button"
                        onClick={() =>
                          setLocationFilter(location)
                        }
                        className="w-full text-right px-4 py-3 text-sm text-slate-700 hover:bg-[#FFF3E0] hover:text-[#B45309] transition border-b border-slate-100 last:border-b-0"
                      >
                        📍 {location}
                      </button>
                    ))}


                  {israeliLocations.filter((location) =>
                    location
                      .toLowerCase()
                      .includes(
                        locationFilter
                          .trim()
                          .toLowerCase()
                      )
                  ).length === 0 && (
                    <div className="px-4 py-3 text-sm text-slate-500">
                      לא נמצא יישוב מתאים
                    </div>
                  )}

                </div>
              )}


            {locationFilter === 'all' && (
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-sm">
                כל האזורים
              </div>
            )}


            {locationFilter !== 'all' && (
              <button
                type="button"
                onClick={() =>
                  setLocationFilter('all')
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center text-sm transition"
                aria-label="נקה אזור"
                title="נקה אזור"
              >
                ×
              </button>
            )}

          </div>

        </div>

      </div>


      {/* שורת תוצאות */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-5 pt-4 border-t border-slate-100">

        <div className="text-sm text-slate-500">

          נמצאו{' '}

          <span className="font-extrabold text-slate-800">
            {displayedListings.length}
          </span>{' '}

          מודעות

        </div>


        {(searchTerm ||
          listingTypeFilter !== 'all' ||
          categoryFilter !== 'all' ||
          serviceLevelFilter !== 'all' ||
          itemConditionFilter !== 'all' ||
          locationFilter !== 'all') && (

          <button
            onClick={() => {
              setSearchTerm('')
              setListingTypeFilter('all')
              setCategoryFilter('all')
              setServiceLevelFilter('all')
              setItemConditionFilter('all')
              setLocationFilter('all')
            }}
            className="text-sm font-bold text-red-500 hover:text-red-600 transition"
          >
            ✕ נקה סינון
          </button>

        )}

      </div>

    </div>

  </div>
)}



  {/* קטגוריות SEO */}
{currentView === 'home' && (
  <section id="categories-section" className="mb-6 scroll-mt-28">

    {/* =====================================================
        מובייל - אקורדיון קטגוריות
    ===================================================== */}



    {/* =====================================================
        מחשב - קטגוריות פתוחות
    ===================================================== */}
    <div className="hidden md:block">

      <div className="relative overflow-hidden bg-white p-5 sm:p-6">

        <div className="relative">

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">

            <div>

              <div className="flex items-center gap-2 mb-1.5">

                <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700">
                  🧩
                </span>

                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  קטגוריות
                </h2>

              </div>

              <p className="text-sm text-slate-500">
                מצאו עבודות, שירותים ועזרה לפי תחום
              </p>

            </div>

            {categoryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all')
                  navigate('/')
                }}
                className="self-start sm:self-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-[#FFF3E0] hover:text-[#B45309] hover:border-[#D97706] transition"
              >
                ↻ הצג את כל הקטגוריות
              </button>
            )}

          </div>


          {/* רשימת קטגוריות */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5">

            {(showAllCategories
              ? categories
              : categories.slice(0, 12)
            ).map((category) => {

              const slug = category
                .trim()
                .replace(/\s+/g, '-')

              const isActive = categoryFilter === category

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(category)
                    navigate(`/קטגוריה/${slug}`)
                  }}
                  className={`group min-h-[48px] px-3 py-3 rounded-xl border text-sm font-bold text-right transition-all duration-200 ${
                    isActive
  ? 'bg-[#D97706] border-[#D97706] text-white shadow-sm'
  : 'bg-white/90 border-slate-200 text-slate-700 hover:border-[#D97706] hover:bg-[#FFF3E0] hover:text-[#B45309] hover:-translate-y-0.5 hover:shadow-sm'
                  }`}
                >

                  <span className="flex items-center justify-between gap-2">

                    <span className="truncate">
                      {category}
                    </span>

                    <span
                      className={`shrink-0 text-xs transition-transform duration-200 group-hover:-translate-x-0.5 ${
                        isActive
                          ? 'text-emerald-100'
                          : 'text-slate-300 group-hover:text-emerald-400'
                      }`}
                    >
                      ←
                    </span>

                  </span>

                </button>
              )
            })}

          </div>


          {/* הצגת כל הקטגוריות */}
          {categories.length > 12 && (
            <div className="flex justify-center mt-5">

              <button
                type="button"
                onClick={() =>
                  setShowAllCategories((prev) => !prev)
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-[#D97706] hover:text-[#B45309] hover:bg-[#FFF3E0] transition"
              >
                {showAllCategories
                  ? '▲ הצג פחות קטגוריות'
                  : `▼ הצג את כל הקטגוריות (${categories.length})`}
              </button>

            </div>
          )}

        </div>

      </div>

    </div>

  </section>
)}










{/* מיקומים נפוצים - קישורי SEO */}
{currentView === 'home' && (
  <section className="mb-6 hidden md:block">

    <div className="bg-white rounded-none border border-slate-200 px-5 py-5">

      <div className="mb-4 flex items-start justify-between gap-4">

  <div>
    <h2 className="text-xl font-extrabold text-slate-900">
      מיקומים נפוצים
    </h2>

    <p className="text-sm text-slate-500 mt-1">
      מצאו עבודות, שירותים ופריטים באזור שלכם
    </p>
  </div>

  {locationFilter !== 'all' && locationFilter.trim() && (
    <button
      type="button"
      onClick={() => {
        setLocationFilter('all')
        setShowAllLocations(false)
        navigate('/')
      }}
      className="self-start inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-[#FFF3E0] hover:text-[#B45309] hover:border-[#D97706] transition"
    >
      ↻ הצג את כל המיקומים
    </button>
  )}

</div>

      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5">

        {[
  'תל אביב - יפו',
  'אשקלון',
  'ראשון לציון',
  'חולון',
  'בת ים',
  'רמת גן',
  'גבעתיים',
  'פתח תקווה',
  'ירושלים',
  'חיפה',
  'באר שבע',
  'נתניה',
  'הרצליה',
  'רעננה',
  'כפר סבא',
  'רמת השרון',
  'רחובות',
  'נס ציונה',
  'יבנה',
  'אשדוד',
  'מודיעין-מכבים-רעות',
  'קריית אונו',
  'נהריה',
  'קריית שמונה'
].slice(0, showAllLocations ? 24 : 12).map((city) => {

                    const slug = city
            .trim()
            .replace(/\s+/g, '-')

          const isActive =
            normalizeLocation(locationFilter) === normalizeLocation(city)

          return (
            <Link
              key={city}
              to={`/מיקום/${encodeURIComponent(slug)}`}
              className={`group min-h-[44px] px-3 py-2.5 rounded-xl border text-sm font-bold transition-all duration-200 flex items-center justify-between gap-2 ${
                isActive
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-500/20'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#D97706] hover:bg-[#FFF3E0] hover:text-[#B45309]'
              }`}
            >
              <span className="truncate">
                {city}
              </span>

              <span className="shrink-0 text-slate-300 group-hover:text-emerald-400 transition">
                →
              </span>
            </Link>
          )

                })}

      </div>

      {/* הצגת כל המיקומים */}
<div className="flex justify-center mt-5">

  <button
    type="button"
    onClick={() =>
      setShowAllLocations((prev) => !prev)
    }
    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-[#D97706] hover:text-[#B45309] hover:bg-[#FFF3E0] transition"
  >
    {showAllLocations
      ? '▲ הצג פחות מיקומים'
      : '▼ הצג את כל המיקומים (24)'}
  </button>

</div>

    </div>

  </section>
)}

{/* =========================================================
    מיקום + מיון
========================================================= */}
{currentView === 'home' && (
  <div className="mb-6">

    {/* =====================================================
        מובייל - אקורדיון
    ===================================================== */}



    {/* =====================================================
        מחשב - אזור קומפקטי פתוח
    ===================================================== */}
    <div className="hidden md:block space-y-4 border border-slate-200 bg-white p-5 shadow-sm rounded-none">

  {/* סרגל מיקום */}
  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between gap-6 flex-wrap">

      <div className="flex items-center gap-3">
        <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-cyan-50 text-cyan-700 text-xl">
          📍
        </span>

        <div>
          <div className="text-base font-extrabold text-slate-900">
            מיקום
          </div>
          <div className="text-sm text-slate-500 mt-1">
            {userCity
              ? `המיקום שלי: ${userCity}`
              : 'מצאו מודעות בסביבה שלכם'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={requestUserLocation}
          disabled={locationLoading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-cyan-50 hover:border-cyan-200 transition disabled:opacity-60"
        >
          📍
          {locationLoading
            ? 'מזהה...'
            : userCity
              ? 'עדכן מיקום'
              : 'מצא את המיקום שלי'}
        </button>

        {userCity && (
          <button
            type="button"
            onClick={() => setNearbyOnly(!nearbyOnly)}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm transition ${
              nearbyOnly
                ? 'bg-cyan-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-cyan-50'
            }`}
          >
            {nearbyOnly ? '✓ מציג מודעות באזור שלי' : 'הצג מודעות באזור שלי'}
          </button>
        )}
      </div>
    </div>

    {nearbyOnly && userLocation && (
      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3 flex-wrap">
        <span className="text-sm font-bold text-slate-600">
          רדיוס חיפוש
        </span>

        <div className="w-full space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-bold text-slate-600">רדיוס חיפוש</span>
            <span className="text-base font-extrabold text-cyan-700">
              {allCountry ? 'כל הארץ' : `${locationRadius} ק"מ`}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="50"
            step="1"
            value={locationRadius}
            disabled={allCountry}
            onChange={(e) => {
              setLocationRadius(Number(e.target.value))
              setAllCountry(false)
            }}
            className="w-full accent-cyan-700 disabled:opacity-40"
            aria-label="רדיוס חיפוש בקילומטרים"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>1</span><span>10</span><span>20</span>
            <span>30</span><span>40</span><span>50 ק"מ</span>
          </div>
          <button
            type="button"
            onClick={() => setAllCountry(!allCountry)}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              allCountry
                ? 'bg-cyan-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-cyan-50'
            }`}
          >
            כל הארץ
          </button>
        </div>
      </div>
    )}

    {locationError && (
      <div className="mt-3 px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
        {locationError}
      </div>
    )}
  </div>

  {/* סרגל מיון וסינון */}
  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between gap-6 flex-wrap">

      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm font-extrabold text-slate-700">
          מיון מודעות
        </span>

        <button
          type="button"
          onClick={() => {
            setSortByDistance(false)
            setListingSort('newest')
          }}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            !sortByDistance && listingSort === 'newest'
              ? 'bg-slate-800 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          🕒 החדשות ביותר
        </button>

        <button
          type="button"
          onClick={() => {
            setSortByDistance(false)
            setListingSort('oldest')
          }}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            !sortByDistance && listingSort === 'oldest'
              ? 'bg-slate-800 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          🕰️ הישנות ביותר
        </button>

        {userLocation && (
          <button
            type="button"
            onClick={() => setSortByDistance(true)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
              sortByDistance
                ? 'bg-cyan-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-cyan-50'
            }`}
          >
            📍 הקרובות ביותר
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm font-extrabold text-slate-700">
          תמונות
        </span>

        {[
          { value: 'all', label: 'הכול' },
          { value: 'with', label: 'עם תמונה' },
          { value: 'without', label: 'ללא תמונה' }
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setImageFilter(option.value)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
              imageFilter === option.value
                ? 'bg-cyan-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-cyan-50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

    </div>
  </div>

</div>

  </div>
)}









    {/* חזרה לכל המודעות - בעמוד מפרסם בלבד */}
  {isAdvertiserPage && (
    <div className="mb-5 flex justify-start">
      <button
        type="button"
        onClick={() => {
          setCurrentView('home')
          navigate('/')
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          })
        }}
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-700 shadow-sm hover:border-[#D97706] hover:text-[#B45309] hover:bg-[#FFF3E0] hover:-translate-y-0.5 transition-all duration-200"
      >
        <span className="text-lg">←</span>
        חזרה לכל המודעות
      </button>
    </div>
  )}

  <div id="listings-section" className="scroll-mt-28" />

{/* תוכן SEO לדפי קטגוריה ומיקום */}
{(categoryFilter !== 'all' || locationFilter !== 'all') && (
  <section className="mb-6 rounded-2xl bg-white border border-slate-100 shadow-sm p-5 sm:p-6">
    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 mb-2">
      {categoryFilter !== 'all' && locationFilter !== 'all'
        ? categoryFilter === 'חפצים'
          ? `חפצים למכירה, למסירה ולהחלפה ב${locationFilter}`
          : `עבודות ושירותים בקטגוריית ${categoryFilter} ב${locationFilter}`
        : categoryFilter !== 'all'
          ? categoryFilter === 'חפצים'
            ? 'חפצים למכירה, למסירה ולהחלפה'
            : `עבודות ושירותים בקטגוריית ${categoryFilter}`
          : `עבודות, שירותים ופריטים ב${locationFilter}`}
    </h1>

    <p className="text-sm sm:text-base leading-7 text-slate-600">
      {categoryFilter !== 'all' && locationFilter !== 'all'
        ? categoryFilter === 'חפצים'
          ? `מצאו חפצים במחירים קטנים, למסירה או להחלפה באזור ${locationFilter}. אפשר לפרסם כאן דברים שכבר לא צריכים ולהציע אותם לאנשים בסביבה.`
          : `מצאו והציעו עבודות ושירותים בתחום ${categoryFilter} באזור ${locationFilter}. חפשו מודעות מקומיות או פרסמו שירות שאתם מציעים לאנשים בסביבה.`
        : categoryFilter !== 'all'
          ? categoryFilter === 'חפצים'
            ? 'מצאו חפצים במחירים קטנים, למסירה או להחלפה בסביבה שלכם. אפשר לפרסם כאן דברים שכבר לא צריכים ולהציע אותם לאנשים באזור.'
            : `כאן תוכלו למצוא ולהציע עבודות ושירותים בתחום ${categoryFilter}. חפשו מודעות בסביבה שלכם או פרסמו שירות שאתם מציעים לאנשים באזור.`
          : `מצאו עבודות קטנות, שירותים ופריטים שמוצעים באזור ${locationFilter}. אפשר לחפש מודעות מקומיות, להציע שירות או לפרסם משהו שיש לכם להציע לאנשים בסביבה.`}
    </p>
  </section>
)}
{/* KESefKIS-COMPACT-PROMO-MY-LISTINGS */}
{currentView === 'my-listings' && displayedListings.length > 0 && (
  <section
    dir="rtl"
    aria-label="פרסום מודעה נוספת"
    className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 sm:px-6"
  >
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-base font-extrabold text-slate-900">
          יש לך עוד משהו להציע?
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          אפשר לפרסם מודעה נוספת בחינם ולהגיע לאנשים בסביבה שלך.
        </p>
      </div>

      <button
        type="button"
        onClick={handleOpenPublishModal}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
      >
        פרסום מודעה נוספת
        <span aria-hidden="true">←</span>
      </button>
    </div>
  </section>
)}

{/* KESefKIS-COMPACT-PROMO-CATEGORY-SEARCH */}
{currentView === 'home' &&
  (categoryFilter !== 'all' ||
   locationFilter !== 'all' ||
   searchTerm.trim()) && (
  <section
    dir="rtl"
    aria-label="פרסום מודעה בחינם"
    className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 sm:px-6"
  >
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-base font-extrabold text-slate-900">
          יש לך משהו להציע לאנשים באזור?
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          מוצר, שירות או עזרה – אפשר לפרסם מודעה רגילה בחינם ולהגיע לאנשים בסביבה.
        </p>
      </div>

      <button
        type="button"
        onClick={handleOpenPublishModal}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
      >
        פרסמו מודעה בחינם
        <span aria-hidden="true">←</span>
      </button>
    </div>
  </section>
)}

{/* רשימת המודעות */}
{loading ? (
  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
    <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-4" />
    <span className="text-sm font-medium">
      טוען מודעות...
    </span>
  </div>
) : displayedListings.length === 0 &&
    !(currentView === 'home' && promotionalPages.length > 0) ? (
  <div className="relative overflow-hidden bg-white p-10 sm:p-14 text-center">

    <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-emerald-100/40 blur-3xl pointer-events-none" />
    <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-cyan-100/30 blur-3xl pointer-events-none" />

    <div className="relative">

      <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-3xl">
        🔎
      </div>

      <p className="text-lg font-bold text-slate-700 mb-2">
        {currentView === 'my-listings'
          ? 'עדיין לא פרסמת אף מודעה.'
          : listings.length === 0
            ? 'עדיין אין מודעות בלוח.'
            : 'לא נמצאו מודעות התואמות לחיפוש או לסינון שבחרת.'}
      </p>

      <p className="text-sm text-slate-500 mb-5">
        {currentView === 'my-listings'
          ? 'פרסם את המודעה הראשונה שלך והתחל לקבל פניות.'
          : listings.length === 0
            ? 'היה הראשון לפרסם עבודה או שירות בלוח.'
            : 'אפשר לנסות לשנות את החיפוש או להסיר את הסינון.'}
      </p>

      {currentView === 'my-listings' ? (
        <button
          onClick={handleOpenPublishModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] text-white font-bold text-sm shadow-sm hover:bg-[#B45309] hover:-translate-y-0.5 transition-all"
        >
          ➕ פרסם את המודעה הראשונה שלך
        </button>
      ) : listings.length === 0 ? (
        <button
          onClick={handleOpenPublishModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] text-white font-bold text-sm shadow-sm hover:bg-[#B45309] hover:-translate-y-0.5 transition-all"
        >
          ➕ היה הראשון לפרסם מודעה
        </button>
      ) : (
        <button
          onClick={() => {
            setSearchTerm('')
            setListingTypeFilter('all')
            setCategoryFilter('all')
            setServiceLevelFilter('all')
            setItemConditionFilter('all')
            setLocationFilter('all')
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm hover:bg-[#FFF3E0] hover:text-[#B45309] hover:border-[#D97706] transition-all"
        >
          ↻ נקה את החיפוש והסינון
        </button>
      )}

    </div>
  </div>
) : (
  <div
  id="listings-section"
  className="w-[calc(100%+1rem)] -mx-2"
>

    <div className="w-full">

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
  {currentView === 'home' && promotionalPages.map((page) => (
    <div
      key={"promo-" + page.id}
      style={{ order: homeCardOrder.get(`promo-${page.id}`) ?? 0 }}
      role="button"
      tabIndex={0}
      aria-label={page.title}
      onClick={() => navigate(`/${encodeURIComponent('פרסום')}/${encodeURIComponent(page.slug)}`, { state: { backgroundLocation: location } })}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          navigate(`/${encodeURIComponent('פרסום')}/${encodeURIComponent(page.slug)}`, { state: { backgroundLocation: location } })
        }
      }}
      className="group relative flex h-full min-w-0 min-h-[190px] flex-col overflow-hidden rounded-2xl bg-white cursor-pointer shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative w-full aspect-[16/9] shrink-0 bg-slate-100 flex items-center justify-center overflow-hidden rounded-t-2xl rounded-b-none">
        {page.image_url ? (
          <img
            src={page.image_url}
            alt={page.title || ''}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-slate-400">
            <span className="text-2xl">?</span>
            <span className="text-xs">אין תמונה</span>
          </div>
        )}
      </div>

      <div className="h-full min-w-0 p-3 sm:p-4 flex flex-col gap-0">
        <div className="flex-1 min-w-0 flex flex-col pt-3">
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-[10px] sm:text-xs font-bold text-amber-700">
              {"\u05e4\u05e8\u05e1\u05d5\u05dd"}
            </span>

            {page.category && (
              <span className="text-xs text-slate-500 truncate">
                {page.category}
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-6 line-clamp-2">
            {page.title}
          </h3>

          {page.location && (
            <div className="flex items-center gap-1 mt-1 min-w-0">
              <span className="text-xs shrink-0">{"\uD83D\uDCCD"}</span>
              <span className="text-xs font-semibold text-slate-600 truncate">
                {page.location}
              </span>
            </div>
          )}

          {page.description && (
            <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-6 line-clamp-2">
              {page.description}
            </p>
          )}

          <div className="mt-auto pt-3 border-t border-slate-100 text-right">
            <span className="text-xs sm:text-sm font-bold text-amber-700">
              {"\u05dc\u05e4\u05e8\u05d8\u05d9\u05dd \u05e0\u05d5\u05e1\u05e4\u05d9\u05dd \u2190"}
            </span>
          </div>
        </div>
      </div>
    </div>
  ))}

  {displayedListings.map((item, index) => {

  return (
    <div className="contents" key={item.id}>
    <div
      key={item.id}
      style={{ order: homeCardOrder.get(String(item.id)) ?? 0 }}
      onClick={(e) => {
  e.stopPropagation()

  if (item.is_paused === true) return

  setSelectedListing(item)
  navigate(`/מודעה/${item.id}`)
}}
      onKeyDown={(e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()

    if (item.is_paused === true) return

    setSelectedListing(item)
    navigate(`/מודעה/${item.id}`)
  }
}}
      role="button"
      tabIndex={0}
      aria-label={`פתח את המודעה ${item.title}`}
      className={`group relative flex h-full min-w-0 ${
  currentView === 'my-listings'
  ? 'min-h-[250px]'
  : 'min-h-[190px]'
} overflow-hidden rounded-2xl bg-white cursor-pointer shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        item.is_featured === true &&
        item.featured_until &&
        new Date(item.featured_until).getTime() > Date.now()
          ? '!bg-amber-100/90 shadow-[0_10px_30px_rgba(217,119,6,0.30)]'
          : ''
      }`}
    >

      {/* פס צבעוני עליון */}
      <div
        className={`hidden ${
          item.listing_type === 'item_request'
            ? 'bg-purple-500'
            : item.listing_type === 'item_offer'
              ? 'bg-orange-500'
              : item.listing_type === 'request'
                ? 'bg-blue-500'
                : 'bg-[#7C9A88]'
        }`}
      />

      <div className="h-full min-w-0 p-3 sm:p-4 flex flex-col gap-0">

        {/* =====================================================
            שורה עליונה — משתמש + מועדפים
            ===================================================== */}
                {/* תמונה בצד ימין */}
        <div className="relative -mx-3 -mt-3 sm:-mx-4 sm:-mt-4 aspect-[16/9] shrink-0 bg-slate-100 flex items-center justify-center overflow-hidden rounded-t-2xl rounded-b-none">
          {(() => {
            const listingImage = item.image_url || (
              Array.isArray(item.image_urls) ? item.image_urls[0] : null
            )

            return listingImage ? (
              <img
                src={listingImage}
                alt={item.title || ''}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-400">
                <span className="text-2xl">🖼️</span>
                <span className="text-xs">אין תמונה</span>
              </div>
            )
          })()}
        </div>

        {/* כל פרטי המודעה בצד שמאל */}
        <div className="flex-1 min-w-0 flex flex-col pt-3">
          <div className="flex items-start justify-between gap-2 mb-2">

          
{/* לייקים משותפים ומועדפים אישיים בנפרד */}
<div className="flex items-center gap-1 shrink-0">
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation()
      toggleListingLike(item.id)
    }}
    disabled={!user || updatingLikeListingId === item.id}
    aria-label={
      likedListingIds.includes(item.id)
        ? 'הסר לייק'
        : 'אהבתי את המודעה'
    }
    title={!user ? 'יש להתחבר כדי לתת לייק' : 'לייק למודעה'}
    className="w-7 h-7 rounded-full flex items-center justify-center text-base hover:bg-slate-100 transition disabled:opacity-60"
  >
    {likedListingIds.includes(item.id) ? '❤️' : '🤍'}
  </button>

  <span
    className="text-xs text-slate-500 min-w-[10px] text-center"
    title="מספר הלייקים"
    aria-label={`${listingLikeCounts[item.id] || 0} לייקים`}
  >
    {listingLikeCounts[item.id] || 0}
  </span>

  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation()
      toggleFavorite(item.id)
    }}
    aria-label={
      favoriteListings.includes(item.id)
        ? 'הסר מהמועדפים'
        : 'הוסף למועדפים'
    }
    title="מועדפים אישיים"
    className="w-7 h-7 rounded-full flex items-center justify-center text-base hover:bg-slate-100 transition"
  >
    {favoriteListings.includes(item.id) ? '⭐' : '☆'}
  </button>
</div>

        </div>

        {/* =====================================================
            סוג מודעה
            ===================================================== */}
        <div className="mb-1.5">

          <span
            className={`text-[10px] sm:text-xs font-bold ${
              item.listing_type === 'item_request'
                ? 'text-purple-600'
                : item.listing_type === 'item_offer'
                  ? 'text-orange-600'
                  : item.listing_type === 'request'
                    ? 'text-blue-600'
                    : 'text-emerald-600'
            }`}
          >
            {item.listing_type === 'item_request'
              ? 'מחפש פריט'
              : item.listing_type === 'item_offer'
                ? 'מציע פריט'
                : item.listing_type === 'request'
                  ? 'מחפש שירות'
                  : 'מציע שירות'}
          </span>

        </div>

        {/* =====================================================
            כותרת
            ===================================================== */}
        
<h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-6 line-clamp-2">
  {item.title}
</h3>
{item.listing_type === 'offer' && item.service_level && (
  <div className="mt-2 inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
    {({
      beginner: 'מתחיל / לומד',
      knowledgeable: 'בעל ידע ויכולת לעזור',
      experienced: 'מנוסה',
      professional: 'בעל מקצוע'
    })[item.service_level] || item.service_level}
  </div>
)}

{item.location && (
  <div className="flex items-center gap-1 mt-1 min-w-0">
    <span className="text-xs shrink-0">📍</span>
    <span className="text-xs font-semibold text-slate-600 truncate">
      {item.location}
    </span>
    {getListingDistance(item) !== null && (
      <span className="text-[10px] text-emerald-700 font-bold whitespace-nowrap">
        {getListingDistance(item) < 1
          ? `${Math.round(getListingDistance(item) * 1000)} מ׳`
          : `${getListingDistance(item).toFixed(1)} ק"מ`}
      </span>
    )}
  </div>
)}

        {/* =====================================================
            תיאור קצר
            ===================================================== */}
        <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-6 line-clamp-2">
  {item.description || 'ללא תיאור נוסף'}
</p>

        {/* =====================================================
            תחתית — מחיר + מיקום + זמן
            ===================================================== */}
        <div className="mt-auto pt-3 border-t border-slate-100">

          <div className="flex items-center justify-between gap-2">

            {/* מחיר */}
            <div className="min-w-0">

              {item.payment_type === 'free' ? (
                <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                  🎁 חינם
                </span>
              ) : item.payment_type === 'barter' ? (
                <span className="text-xs sm:text-sm font-extrabold text-amber-700">
                  🔄 ברטר
                </span>
              ) : item.payment_type === 'cash_or_barter' ? (
                <span className="text-xs sm:text-sm font-extrabold text-purple-700">
                  ₪{item.price || ''} / 🔄
                </span>
              ) : item.price ? (
                <span className="text-sm sm:text-base font-extrabold text-slate-900">
                  ₪{item.price}
                </span>
              ) : (
                <span className="text-[10px] text-slate-400">
                  מחיר לא צוין
                </span>
              )}

            </div>

            {/* זמן */}
            <span className="text-[9px] sm:text-[10px] text-slate-400 whitespace-nowrap">
              {getRelativeTime(item.created_at)}
            </span>

          </div>

          

          {currentView === 'my-listings' && (
            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100">

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  handleOpenEditModal(item)
                }}
                className="flex-1 h-8 rounded-lg bg-slate-50 hover:bg-[#FFF3E0] text-slate-600 hover:text-[#B45309] border border-slate-200 hover:border-[#D97706] text-[11px] font-bold transition"
              >
                ✏️ עריכה
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteListing(item.id)
                }}
                className="flex-1 h-8 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-200 text-[11px] font-bold transition"
              >
                🗑️ מחיקה
              </button>

            </div>
                    )}
          </div>
        </div>

      </div>
    </div>
    </div>
  )

        })}


    </div>
  </div>
  </div>
)}
</main>


{/* =========================================================
    מודאל פרטי המודעה
========================================================= */}

{selectedPromotionalPage && (
  <div
    className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setSelectedPromotionalPage(null)}
  >
    <article
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={selectedPromotionalPage.title}
      className="bg-white w-full max-w-2xl max-h-[94vh] overflow-y-auto rounded-xl shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 border-b bg-white/95 backdrop-blur">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">?</span>
          <span className="font-extrabold text-slate-900 truncate">
            {"\u05e4\u05e8\u05e1\u05d5\u05dd \u05de\u05d9\u05d5\u05d7\u05d3"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSelectedPromotionalPage(null)}
          className="w-10 h-10 shrink-0 rounded-full hover:bg-slate-100 text-xl"
          aria-label={"\u05e1\u05d2\u05d9\u05e8\u05d4"}
        >
          ?
        </button>
      </div>

      {selectedPromotionalPage.image_url && (
        <img
          src={selectedPromotionalPage.image_url}
          alt={selectedPromotionalPage.title || ''}
          className="w-full max-h-[360px] object-contain bg-slate-50"
        />
      )}

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
            {"\u05e4\u05e8\u05e1\u05d5\u05dd"}
          </span>
          {selectedPromotionalPage.category && (
            <span className="text-sm text-slate-500">
              {selectedPromotionalPage.category}
            </span>
          )}
          {selectedPromotionalPage.location && (
            <span className="text-sm text-slate-500">
              ?? {selectedPromotionalPage.location}
            </span>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
          {selectedPromotionalPage.title}
        </h2>

        {selectedPromotionalPage.description && (
          <p className="whitespace-pre-wrap text-slate-700 leading-7">
            {selectedPromotionalPage.description}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          {selectedPromotionalPage.target_url && (
            <button
              type="button"
              onClick={() => {
                const target = selectedPromotionalPage.target_url
                setSelectedPromotionalPage(null)
                if (target === '/') {
                  if (!user) {
                    setPendingPublishAfterAuth(true)
                  }
                  handleOpenPublishModal()
                  return
                }
                if (target.startsWith('/')) {
                  navigate(target)
                } else {
                  window.location.assign(target)
                }
              }}
              className="flex items-center justify-center gap-2 w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl transition"
            >
              {"\u05dc\u05e4\u05e8\u05d8\u05d9\u05dd \u05e0\u05d5\u05e1\u05e4\u05d9\u05dd"}
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              const sharePath =
                '/' +
                decodeURIComponent('%D7%A4%D7%A8%D7%A1%D7%95%D7%9D') +
                '/' +
                selectedPromotionalPage.slug
              const shareUrl = window.location.origin + sharePath + '?v=2'

              try {
                if (navigator.share) {
                  await navigator.share({
                    title: selectedPromotionalPage.title,
                    text: selectedPromotionalPage.description || selectedPromotionalPage.title,
                    url: shareUrl
                  })
                } else {
                  await navigator.clipboard.writeText(shareUrl)
                  window.alert('\u05d4\u05e7\u05d9\u05e9\u05d5\u05e8 \u05d4\u05d5\u05e2\u05ea\u05e7.')
                }
              } catch (error) {
                if (error.name !== 'AbortError') {
                  window.prompt('\u05d4\u05e2\u05ea\u05e7 \u05d0\u05ea \u05d4\u05e7\u05d9\u05e9\u05d5\u05e8:', shareUrl)
                }
              }
            }}
            className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3.5 rounded-xl transition"
          >
            {"\u05e9\u05ea\u05e3 \u05d0\u05ea \u05d4\u05e4\u05e8\u05e1\u05d5\u05dd"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSelectedPromotionalPage(null)}
          className="w-full mt-4 py-3 text-sm font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          {"\u05e1\u05d2\u05d5\u05e8"}
        </button>
      </div>
    </article>
  </div>
)}

{selectedListing && (
  <div
    className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => {
      setSelectedListing(null)
      navigate('/')
    }}
  >
    <div
  className="bg-white w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-none shadow-2xl overflow-hidden"
  dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* =========================================================
          כותרת המודאל
      ========================================================= */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 px-3 py-3 sm:px-6 sm:py-4 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur-md z-20">

        <div className="flex items-center gap-3 min-w-0">

          <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
            📋
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-slate-900">
              פרטי המודעה
            </h2>

            <p className="text-xs text-slate-500 mt-0.5">
              כסף כיס
            </p>
          </div>

        </div>

        <div className="grid grid-cols-5 items-center gap-1 w-full sm:flex sm:gap-2 sm:w-auto shrink-0">

          {/* לב — הצבעת אמון */}
          <button
            type="button"
            onClick={() => toggleListingLike(selectedListing.id)}
            disabled={!user || updatingLikeListingId === selectedListing.id}
            aria-label={likedListingIds.includes(selectedListing.id) ? '\u05d4\u05e1\u05e8 \u05dc\u05d9\u05d9\u05e7' : '\u05d0\u05d4\u05d1\u05ea\u05d9 \u05d0\u05ea \u05d4\u05de\u05d5\u05d3\u05e2\u05d4'}
            title={!user ? '\u05d9\u05e9 \u05dc\u05d4\u05ea\u05d7\u05d1\u05e8 \u05db\u05d3\u05d9 \u05dc\u05d4\u05e6\u05d1\u05d9\u05e2' : '\u05d4\u05e6\u05d1\u05e2\u05ea \u05d0\u05de\u05d5\u05df'}
            className={`h-9 w-full sm:w-10 shrink-0 rounded-none sm:rounded-xl border-0 sm:border flex items-center justify-center text-xl transition disabled:opacity-50 bg-transparent sm:bg-slate-50 disabled:opacity-50 ${likedListingIds.includes(selectedListing.id) ? 'bg-red-50 border-red-200 text-red-600' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-red-50'}`}
          >
            {likedListingIds.includes(selectedListing.id) ? '\u2764\uFE0F' : '\u{1F90D}'}
          </button>

          {/* כוכב — מועדפים אישיים */}
          <button
            type="button"
            onClick={() => toggleFavorite(selectedListing.id)}
            aria-label={favoriteListings.includes(selectedListing.id) ? '\u05d4\u05e1\u05e8 \u05de\u05de\u05d5\u05e2\u05d3\u05e4\u05d9\u05dd' : '\u05d4\u05d5\u05e1\u05e3 \u05dc\u05de\u05d5\u05e2\u05d3\u05e4\u05d9\u05dd'}
            title={favoriteListings.includes(selectedListing.id) ? '\u05d4\u05e1\u05e8 \u05de\u05de\u05d5\u05e2\u05d3\u05e4\u05d9\u05dd' : '\u05de\u05d5\u05e2\u05d3\u05e4\u05d9\u05dd \u05d0\u05d9\u05e9\u05d9\u05d9\u05dd'}
            className={`h-9 w-full sm:w-10 shrink-0 rounded-none sm:rounded-xl border-0 sm:border flex items-center justify-center text-xl sm:text-2xl transition bg-transparent sm:bg-slate-50 ${favoriteListings.includes(selectedListing.id) ? 'bg-amber-50 border-amber-200 text-amber-500' : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-amber-50'}`}
          >
            {favoriteListings.includes(selectedListing.id) ? '\u2605' : '\u2606'}
          </button>
          {/* שיתוף */}
          <button
            onClick={() => handleShareListing(selectedListing)}
            className="h-9 sm:h-10 px-1 sm:px-3 rounded-none sm:rounded-xl bg-transparent sm:bg-emerald-50 hover:bg-emerald-50 sm:hover:bg-emerald-100 text-emerald-700 font-bold text-sm transition flex items-center justify-center gap-1 sm:gap-2"
            aria-label="שיתוף המודעה"
          >
            <span>🔗</span>
            <span className="hidden sm:inline">
              שיתוף
            </span>
          </button>

          {/* דיווח */}
          <button
            type="button"
            onClick={() => {
              setReportReason('')
              setReportDetails('')
              setIsReportModalOpen(true)
            }}
            className="h-9 sm:h-10 px-1 sm:px-3 rounded-none sm:rounded-xl bg-transparent sm:bg-red-50 hover:bg-red-50 sm:hover:bg-red-100 text-red-700 border-0 sm:border sm:border-red-200 text-sm font-bold transition flex items-center justify-center gap-1 sm:gap-2"
          >
            ⚠️
            <span className="hidden sm:inline">
              דיווח
            </span>
          </button>

          {/* סגירה */}
          <button
            onClick={() => {
              setSelectedListing(null)
              navigate('/')
            }}
            className="h-9 w-full sm:w-10 sm:h-10 rounded-none sm:rounded-xl bg-transparent sm:bg-slate-100 hover:bg-slate-100 sm:hover:bg-slate-200 text-slate-700 text-xl transition shrink-0 flex items-center justify-center"
            aria-label="סגירת חלון"
          >
            ×
          </button>

        </div>
      </div>


      {/* =========================================================
          גלריית תמונות
      ========================================================= */}
      <div className="w-full bg-slate-100 p-3 sm:p-4">

        {(() => {

          const allImages = [
            ...(selectedListing.image_url
              ? [selectedListing.image_url]
              : []),
            ...(Array.isArray(selectedListing.image_urls)
              ? selectedListing.image_urls
              : [])
          ]

          if (allImages.length === 0) {
            return (
              <div className="w-full h-40 sm:h-52 bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50 rounded-none flex flex-col items-center justify-center text-slate-400 gap-2">
                <span className="text-3xl">
                  🖼️
                </span>

                <span className="text-sm font-medium">
                  ללא תמונה
                </span>
              </div>
            )
          }

          const mainImage = allImages[0]
          const thumbnails = allImages.slice(1)

          return (
            <>

              {/* תמונה ראשית */}
              <button
                type="button"
                onClick={() => setGalleryImage(mainImage)}
                className="relative w-full h-64 sm:h-72 md:h-80 bg-slate-200 rounded-none overflow-hidden group cursor-zoom-in block"
              >

                <img
                  src={mainImage}
                  alt={selectedListing.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center">

                  <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-bold">
                    🔍 הגדל תמונה
                  </span>

                </div>

              </button>


              {/* תמונות נוספות */}
              {thumbnails.length > 0 && (
                <div className="mt-3">

                  <div className="flex items-center justify-between mb-2 px-1">

                    <span className="text-xs font-bold text-slate-500">
                      📸 תמונות נוספות
                    </span>

                    <span className="text-xs text-slate-400">
                      {thumbnails.length} תמונות
                    </span>

                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">

                    {thumbnails.map((imageUrl, index) => (
                      <button
                        key={`${imageUrl}-${index}`}
                        type="button"
                        onClick={() => {
                          setSelectedListing((previous) => ({
                            ...previous,
                            image_url: imageUrl,
                            image_urls: [
                              mainImage,
                              ...thumbnails.filter(
                                (_, thumbnailIndex) =>
                                  thumbnailIndex !== index
                              )
                            ]
                          }))
                        }}
                        className="relative h-24 sm:h-28 md:h-32 rounded-xl overflow-hidden bg-white border-2 border-transparent hover:border-emerald-500 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                      >

                        <img
                          src={imageUrl}
                          alt={`${selectedListing.title} - תמונה ${index + 2}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />

                        <div className="absolute bottom-1 left-1 right-1 flex justify-center">

                          <span className="bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                            הצג כתמונה ראשית
                          </span>

                        </div>

                      </button>
                    ))}

                  </div>
                </div>
              )}

            </>
          )
        })()}

      </div>


      {/* =========================================================
          תוכן המודעה
      ========================================================= */}
      <div className="p-5 sm:p-6 md:p-8">

        {/* סוג + קטגוריה + מחיר */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

          <div className="flex flex-wrap items-center gap-2">

            {selectedListing.listing_type === 'item_request' ? (
  <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-100 text-sm font-bold px-3 py-1.5 rounded-xl">
    🟣 מחפש פריט
  </span>
) : selectedListing.listing_type === 'item_offer' ? (
  <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 border border-orange-100 text-sm font-bold px-3 py-1.5 rounded-xl">
    🟠 מציע פריט
  </span>
) : selectedListing.listing_type === 'request' ? (
  <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-100 text-sm font-bold px-3 py-1.5 rounded-xl">
    🔵 מחפש שירות / עזרה
  </span>
) : (
  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 text-sm font-bold px-3 py-1.5 rounded-xl">
    🟢 מציע עבודה / שירות
  </span>
)}

            <span className="bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold px-3 py-1.5 rounded-xl">
              {selectedListing.category || 'כללי'}
            </span>

          </div>

          {/* מחיר / תמורה */}
          {selectedListing.payment_type === 'free' ? (
  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-lg font-extrabold px-3 py-1.5 rounded-xl whitespace-nowrap">
    🎁 למסירה בחינם
  </span>
) : selectedListing.payment_type === 'barter' ? (
            <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 text-lg font-extrabold px-3 py-1.5 rounded-xl whitespace-nowrap">
              🔄 ברטר
            </span>
          ) : selectedListing.payment_type === 'cash_or_barter' ? (
            <div className="flex flex-col items-end gap-1">
              <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-200 text-sm font-extrabold px-3 py-1.5 rounded-xl whitespace-nowrap">
                💵🔄 תשלום או ברטר
              </span>

              {selectedListing.price && (
                <span className="text-sm text-slate-500">
                  ₪{selectedListing.price} או ברטר
                </span>
              )}
            </div>
          ) : selectedListing.price ? (
            <span className="text-2xl font-extrabold text-slate-900 whitespace-nowrap">
              ₪{selectedListing.price}
            </span>
          ) : (
            <span className="text-sm text-slate-400 font-medium">
              מחיר לא צוין
            </span>
          )}

        </div>


        {/* כותרת */}
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-5 leading-tight">
          {selectedListing.title}
        </h2>
        {selectedListing.category === 'חפצים' && selectedListing.item_condition && (
          <span className="inline-flex items-center gap-1.5 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2 text-orange-800 font-semibold">
            מצב המוצר: {({
              new: 'חדש',
              used: 'משומש',
              defective: 'תקול או מקולקל'
            })[selectedListing.item_condition] || selectedListing.item_condition}
          </span>
        )}
{selectedListing.listing_type === 'offer' && selectedListing.service_level && (
  <div className="mt-3 mb-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
    <div className="text-sm font-bold text-teal-900">
      רמת ניסיון בשירות
    </div>
    <div className="mt-1 text-sm text-teal-800">
      {({
        beginner: 'מתחיל / לומד',
        knowledgeable: 'בעל ידע ויכולת לעזור',
        experienced: 'מנוסה',
        professional: 'בעל מקצוע'
      })[selectedListing.service_level] || selectedListing.service_level}
    </div>
  </div>
)}


        {/* פרטי בסיס */}
        <div className="flex flex-wrap gap-2.5 mb-7 text-sm">

          {selectedListing.location && (
            <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-600">
              📍 {selectedListing.location}
            </span>
          )}

          {selectedListing.created_at && (
            <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-600">
              📅 פורסם:{' '}
              {new Date(
                selectedListing.created_at
              ).toLocaleDateString('he-IL')}
            </span>
          )}

          {selectedListing.updated_at &&
            selectedListing.created_at &&
            new Date(selectedListing.updated_at).getTime() >
              new Date(selectedListing.created_at).getTime() + 60000 && (
              <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-700 rounded-xl px-3 py-2">
                🔄 עודכן:{' '}
                {new Date(
                  selectedListing.updated_at
                ).toLocaleDateString('he-IL')}
              </span>
            )}

        </div>


        {/* תיאור מלא */}
        <div className="mb-8">

          <div className="flex items-center gap-2 mb-3">

            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              📝
            </span>

            <h3 className="text-lg font-extrabold text-slate-900">
              אודות המודעה
            </h3>

          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-5">

            <p className="text-slate-600 leading-8 whitespace-pre-wrap">
              {selectedListing.description || 'לא נוסף תיאור למודעה.'}
            </p>

          </div>

        </div>


        {/* =========================================================
            פרטי מפרסם
        ========================================================= */}
        <div className="border-t border-slate-200 pt-6">

          <div className="flex items-center gap-2 mb-4">

            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              {selectedListing.is_demo ? '💡' : '👤'}
            </span>

            <h3 className="text-lg font-extrabold text-slate-900">
              {selectedListing.is_demo
                ? 'מודעת דוגמה'
                : 'פרטי המפרסם'}
            </h3>

          </div>


          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">

  <div className="flex items-center gap-4">

    {selectedListing.is_demo ? (
      <div className="w-14 h-14 shrink-0 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-2xl">
        💡
      </div>
    ) : selectedListing.advertiser_avatar ? (
      <>
        <img
          src={selectedListing.advertiser_avatar}
          alt={selectedListing.advertiser_name || 'המפרסם'}
          className="w-14 h-14 shrink-0 rounded-full object-cover border-2 border-white"
          onError={(e) => {
            console.error(
              'Advertiser avatar failed to load:',
              e.currentTarget.src
            )

            e.currentTarget.style.display = 'none'

            const fallback = e.currentTarget.nextElementSibling

            if (fallback) {
              fallback.style.display = 'flex'
            }
          }}
        />

        <div
          className="w-14 h-14 shrink-0 rounded-full bg-emerald-100 items-center justify-center text-emerald-700 text-xl font-bold"
          style={{ display: 'none' }}
        >
          {(selectedListing.advertiser_name || 'משתמש')
            .charAt(0)
            .toUpperCase()}
        </div>
      </>
    ) : (
      <div className="w-14 h-14 shrink-0 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xl font-bold">
        {(selectedListing.advertiser_name || 'משתמש')
          .charAt(0)
          .toUpperCase()}
      </div>
    )}

    <div className="min-w-0 flex-1">

      <p className="font-extrabold text-slate-900">
        {selectedListing.is_demo
          ? 'מודעת דוגמה'
          : selectedListing.advertiser_name || 'משתמש רשום'}
      </p>

      {selectedListing.is_demo ? (
        <p className="text-sm text-slate-500 mt-0.5">
          מודעה לדוגמה להצגת השימוש באתר
        </p>
      ) : (
        <div className="mt-2 space-y-1">

          {selectedListing.advertiser_listing_count > 0 && (
            <p className="text-sm text-slate-600">
              📋 {selectedListing.advertiser_listing_count}{' '}
              {selectedListing.advertiser_listing_count === 1
                ? 'מודעה'
                : 'מודעות'}
            </p>
          )}

          {selectedListing.advertiser_created_at && (
            <p className="text-sm text-slate-500">
              📅 פעיל באתר מאז{' '}
              {new Date(
                selectedListing.advertiser_created_at
              ).toLocaleDateString('he-IL', {
                month: 'long',
                year: 'numeric'
              })}
            </p>
          )}

        </div>
      )}

    </div>

  </div>

  {!selectedListing.is_demo && selectedListing.user_id && (
    <button
      type="button"
      onClick={() => {
  setSelectedListing(null)
setScrollToListings(true)
navigate(`/מפרסם/${selectedListing.user_id}`)
  setTimeout(() => {
    document.getElementById('listings-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }, 50)
}}
      className="mt-4 w-full flex items-center justify-center gap-2 bg-white hover:bg-[#FFF3E0] border border-slate-200 hover:border-[#D97706] text-[#B45309] font-bold py-3 rounded-xl transition"
    >
      הצג את כל המודעות של {selectedListing.advertiser_name || 'המפרסם'}
      <span>←</span>
    </button>
  )}

</div>


          {/* כפתורי פעולה */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {getValidWebsiteUrl(selectedListing.website_url) && (
              <a
                href={getValidWebsiteUrl(selectedListing.website_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-3.5 rounded-xl transition"
              >
                🌐 כניסה לאתר
              </a>
            )}

            {/* צור קשר */}
            {selectedListing.phone && (
              <button
                onClick={() => setContactListing(selectedListing)}
                className="flex items-center justify-center gap-2 w-full bg-[#D97706] hover:bg-[#B45309] text-white font-bold py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all"
              >
                💬 צור קשר עם המפרסם
              </button>
            )}

            {/* שיתוף */}
            <button
              onClick={() => handleShareListing(selectedListing)}
              className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3.5 rounded-xl transition"
            >
              🔗 שתף את המודעה
            </button>

          </div>

        </div>


        {/* KESefKIS-COMPACT-PROMO-LISTING-DETAIL */}
        <section
          aria-label="פרסום מודעה נוספת"
          className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
        >
          <h3 className="text-base font-extrabold text-slate-900">
            יש לך משהו נוסף להציע?
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            פרסמו מודעה בחינם והתחברו לאנשים נוספים באזור שלכם.
          </p>

          <button
            type="button"
            onClick={handleOpenPublishModal}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:w-auto"
          >
            פרסום מודעה בחינם
            <span aria-hidden="true">←</span>
          </button>
        </section>

        {/* סגירה */}
        <button
          onClick={() => {
            setSelectedListing(null)
            navigate('/')
          }}
          className="w-full mt-5 py-3 text-sm font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          סגור
        </button>

      </div>
    </div>


    {/* =========================================================
        חלון תמונה מוגדלת
    ========================================================= */}
    {galleryImage && (
      <div
        className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={() => setGalleryImage(null)}
      >

        {/* סגירה */}
        <button
          type="button"
          onClick={() => setGalleryImage(null)}
          className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white text-2xl flex items-center justify-center transition"
          aria-label="סגור תמונה"
        >
          ×
        </button>

        {/* התמונה */}
        <img
          src={galleryImage}
          alt={selectedListing.title}
          onClick={(e) => e.stopPropagation()}
          className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
        />

      </div>
    )}

  </div>
)}


{/* =========================================================
    מודאל דיווח
========================================================= */}

{isReportModalOpen && (
  <div
    className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    onClick={() => setIsReportModalOpen(false)}
  >

    <div
      dir="rtl"
      className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >

      {/* כותרת */}
      <div className="bg-gradient-to-br from-red-500 to-rose-600 px-6 py-6 text-white">

        <div className="flex items-center justify-between gap-4">

          <div>

            <div className="text-3xl mb-2">
              ⚠️
            </div>

            <h2 className="text-2xl font-extrabold">
              דיווח על מודעה
            </h2>

            <p className="text-red-50 text-sm mt-1">
              עזור לנו לשמור על לוח מודעות בטוח ואמין
            </p>

          </div>

          <button
            type="button"
            onClick={() => setIsReportModalOpen(false)}
            className="w-10 h-10 shrink-0 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-xl transition"
            aria-label="סגירה"
          >
            ×
          </button>

        </div>

      </div>


      {/* תוכן */}
      <div className="p-6 space-y-5">

                {selectedListing && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">

            <p className="text-xs text-slate-400 font-semibold mb-1">
              המודעה שעליה מדווחים
            </p>

            <p className="font-extrabold text-slate-900 line-clamp-2">
              {selectedListing.title}
            </p>

          </div>
        )}


        {/* סיבת הדיווח */}
        <div>

          <label className="block text-sm font-extrabold text-slate-800 mb-2">
            סיבת הדיווח
          </label>

          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 transition"
          >

            <option value="">
              בחר סיבה
            </option>

            <option value="תוכן אסור">
              תוכן אסור
            </option>

            <option value="תוכן מיני">
              תוכן מיני
            </option>

            <option value="הונאה או התחזות">
              הונאה או התחזות
            </option>

            <option value="ספאם">
              ספאם או פרסום לא רצוי
            </option>

            <option value="תוכן פוגעני">
              תוכן פוגעני או מאיים
            </option>

            <option value="מידע מטעה">
              מידע מטעה או שקרי
            </option>

            <option value="אחר">
              סיבה אחרת
            </option>

          </select>

        </div>


        {/* פרטים נוספים */}
        <div>

          <label className="block text-sm font-extrabold text-slate-800 mb-2">
            פרטים נוספים
            <span className="text-slate-400 font-normal mr-1">
              (לא חובה)
            </span>
          </label>

          <textarea
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="אפשר לפרט מה הבעיה במודעה..."
            className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 transition resize-none"
          />

          <div className="text-left text-xs text-slate-400 mt-1">
            {reportDetails.length}/1000
          </div>

        </div>


        {/* הסבר */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">

          <div className="flex gap-3">

            <span className="text-lg">
              💡
            </span>

            <p className="text-sm text-amber-800 leading-6">
              הדיווח ייבדק על ידי מפעיל האתר. אין להשתמש במערכת הדיווחים
              לצורך הטרדה או דיווחים כוזבים.
            </p>

          </div>

        </div>


        {/* פעולות */}
        <div className="flex gap-3 pt-1">

          <button
            type="button"
            onClick={() => setIsReportModalOpen(false)}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold transition"
          >
            ביטול
          </button>

          <button
            type="button"
            disabled={!reportReason}
            onClick={async () => {

              if (!reportReason || !selectedListing) return

              if (!user) {
                alert('כדי לדווח על מודעה צריך להתחבר לחשבון.')
                return
              }

              try {

                const { error } = await supabase
                  .from('reports')
                  .insert({
                    listing_id: selectedListing.id,
                    reporter_id: user.id,
                    reason: reportReason,
                    details: reportDetails.trim() || null
                  })

                if (error) {

                  console.error(
                    'שגיאה בשליחת דיווח:',
                    error
                  )

                  alert(
                    'לא הצלחנו לשלוח את הדיווח.\n\n' +
                    error.message
                  )

                  return
                }

                alert(
                  'הדיווח התקבל. תודה שעזרת לנו לשמור על האתר.'
                )

                setIsReportModalOpen(false)
                setReportReason('')
                setReportDetails('')

              } catch (err) {

                console.error(
                  'שגיאה לא צפויה בשליחת הדיווח:',
                  err
                )

                alert(
                  'אירעה שגיאה בשליחת הדיווח.\n\n' +
                  (err?.message || 'שגיאה לא ידועה')
                )

              }

            }}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition"
          >
            שליחת דיווח
          </button>

        </div>

      </div>
    </div>
  </div>
)}

      {shareListing && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShareListing(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  שתף את המודעה
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  בחר איפה לשתף
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShareListing(null)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-lg transition"
                aria-label="סגירת חלון השיתוף"
              >
                ×
              </button>
            </div>

            <div className="p-5 space-y-3">
              {/* WhatsApp */}
              <button
                type="button"
                onClick={() => {
                  const url =
                    `https://wa.me/?text=${encodeURIComponent(
                      `${shareListing.shareData.text}\n\n${shareListing.shareUrl}`
                    )}`
                  window.open(url, '_blank', 'noopener,noreferrer')
                  setShareListing(null)
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold transition"
              >
                <span className="text-2xl">💬</span>
                <span>WhatsApp</span>
              </button>

              {/* Facebook */}
              <button
                type="button"
                onClick={() => {
                  const url =
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                      shareListing.shareUrl
                    )}`
                  window.open(url, '_blank', 'width=700,height=600')
                  setShareListing(null)
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold transition"
              >
                <span className="text-2xl">f</span>
                <span>Facebook</span>
              </button>

              {/* Telegram */}
              <button
                type="button"
                onClick={() => {
                  const url =
                    `https://t.me/share/url?url=${encodeURIComponent(
                      shareListing.shareUrl
                    )}&text=${encodeURIComponent(
                      shareListing.shareData.text
                    )}`
                  window.open(url, '_blank', 'noopener,noreferrer')
                  setShareListing(null)
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold transition"
              >
                <span className="text-2xl">✈️</span>
                <span>Telegram</span>
              </button>

              {/* Email */}
              <button
                type="button"
                onClick={() => {
                  const subject = encodeURIComponent(
                    shareListing.shareData.title
                  )

                  const body = encodeURIComponent(
                    `${shareListing.shareData.text}\n\n${shareListing.shareUrl}`
                  )

                  window.location.href =
                    `mailto:?subject=${subject}&body=${body}`

                  setShareListing(null)
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold transition"
              >
                <span className="text-2xl">✉️</span>
                <span>אימייל</span>
              </button>

              {/* Copy link */}
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      shareListing.shareUrl
                    )
                    setShareListing(null)
                    alert('הקישור למודעה הועתק בהצלחה.')
                  } catch (error) {
                    console.error(
                      'שגיאה בהעתקת הקישור:',
                      error
                    )
                    alert('לא ניתן היה להעתיק את הקישור.')
                  }
                }}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold transition"
              >
                <span className="text-2xl">🔗</span>
                <span>העתק קישור</span>
              </button>
            </div>
          </div>
        </div>
      )}







{showReportsAdmin && (
  <div
    className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    onClick={() => setShowReportsAdmin(false)}
  >
    <div
      dir="rtl"
      className="w-full max-w-5xl max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >

      {/* כותרת */}
      <div className="bg-gradient-to-br from-red-600 to-rose-700 px-6 py-6 text-white flex items-center justify-between gap-4">
        <div>
          <div className="text-3xl mb-2">
            🚨
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold">
            ניהול דיווחים
          </h2>

          <p className="text-red-100 text-sm mt-1">
            דיווחים שהתקבלו ממשתמשי האתר
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowReportsAdmin(false)}
          className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-xl transition"
          aria-label="סגירה"
        >
          ×
        </button>
      </div>

      {/* תוכן */}
      <div className="p-6 overflow-y-auto">

        {reportsLoading ? (
          <div className="py-16 text-center">
            <div className="text-4xl mb-4">
              ⏳
            </div>

            <p className="text-slate-500 font-semibold">
              טוען דיווחים...
            </p>
          </div>
        ) : reports.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-5xl mb-4">
              ✅
            </div>

            <h3 className="text-xl font-extrabold text-slate-900">
              אין דיווחים
            </h3>

            <p className="text-slate-500 mt-2">
              כרגע לא התקבלו דיווחים על מודעות.
            </p>
          </div>
        ) : (
          <div className="space-y-5">

            {reports.map((report) => (
              <div
                key={report.id}
                className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm"
              >

                {/* כותרת הדיווח */}
                <div className="p-5 bg-slate-50 border-b border-slate-200">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">

                        <span className="text-xs font-bold bg-red-100 text-red-700 px-2.5 py-1 rounded-lg">
                          ⚠️ {report.reason}
                        </span>

                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                            report.status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : report.status === 'resolved'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {report.status === 'pending'
                            ? 'ממתין לטיפול'
                            : report.status === 'resolved'
                              ? 'טופל'
                              : 'נסגר'}
                        </span>

                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900">
                        {report.listings?.title || 'המודעה אינה זמינה'}
                      </h3>

                      <p className="text-xs text-slate-400 mt-1">
                        דווח בתאריך:{' '}
                        {new Date(report.created_at).toLocaleString('he-IL')}
                      </p>
                    </div>

                  </div>
                </div>

                {/* תוכן הדיווח */}
                <div className="p-5 space-y-4">

                  {report.listings && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-xs font-bold text-slate-400 mb-2">
                        פרטי המודעה
                      </p>

                      <p className="font-bold text-slate-900">
                        {report.listings.title}
                      </p>

                      {report.listings.description && (
                        <p className="text-sm text-slate-600 mt-2 leading-6">
                          {report.listings.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 mt-3">

                        {report.listings.category && (
                          <span className="text-xs bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg">
                            {report.listings.category}
                          </span>
                        )}

                        {report.listings.location && (
                          <span className="text-xs bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg">
                            📍 {report.listings.location}
                          </span>
                        )}

                        {report.listings.price && (
                          <span className="text-xs bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg">
                            ₪{report.listings.price}
                          </span>
                        )}

                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-1">
                      פרטי הדיווח
                    </p>

                    <p className="text-sm text-slate-700 leading-6">
                      {report.details || 'המשתמש לא הוסיף פרטים נוספים.'}
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
  <p className="text-xs font-bold text-blue-600 mb-1">
    מזהה המדווח
  </p>

  <p className="text-xs text-blue-800 break-all font-mono">
    {report.reporter_id || 'לא זמין'}
  </p>
</div>

<div className="border-t border-slate-200 pt-4 mt-4">

  <label className="block text-xs font-extrabold text-slate-500 mb-2">
    הערה פנימית למנהל
  </label>

  <textarea
    defaultValue={report.admin_note || ''}
    id={`report-note-${report.id}`}
    rows={3}
    placeholder="לדוגמה: בדקתי את המודעה ונראה שהכול תקין..."
    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 resize-none"
  />

  <div className="flex flex-wrap gap-2 mt-3">

    <button
      type="button"
      onClick={() => {
        const note =
          document.getElementById(`report-note-${report.id}`)?.value || ''

        updateReportStatus(
          report.id,
          'resolved',
          note
        )
      }}
      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition"
    >
      🟢 סמן כטופל
    </button>

    <button
      type="button"
      onClick={() => {
        const note =
          document.getElementById(`report-note-${report.id}`)?.value || ''

        updateReportStatus(
          report.id,
          'dismissed',
          note
        )
      }}
      className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold transition"
    >
      ⚪ סגור ללא פעולה
    </button>

    {report.status !== 'pending' && (
      <button
        type="button"
        onClick={() => {
          const note =
            document.getElementById(`report-note-${report.id}`)?.value || ''

          updateReportStatus(
            report.id,
            'pending',
            note
          )
        }}
        className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 px-4 py-2.5 rounded-xl text-sm font-bold transition"
      >
        ↩️ החזר להמתנה
      </button>
    )}

  </div>

</div>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

      {/* תחתית */}
      <div className="border-t border-slate-200 p-4 bg-slate-50 flex justify-end">
        <button
          type="button"
          onClick={() => setShowReportsAdmin(false)}
          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-2.5 rounded-xl font-bold transition"
        >
          סגור
        </button>
      </div>

    </div>
  </div>
)}






{showAllListingsAdmin && isAdmin && (
  <div
    className="fixed inset-0 z-[50] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setShowAllListingsAdmin(false)}
  >
    <div
      dir="rtl"
      className="w-full max-w-5xl max-h-[92vh] overflow-hidden bg-white rounded-3xl shadow-2xl flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-gradient-to-l from-cyan-50 to-white">
        <div>
          <h2 className="text-xl font-black text-slate-900">
            📋 ניהול כל המודעות
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            עריכה, מחיקה והשהיה של מודעות באתר
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAllListingsAdmin(false)}
          className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl font-bold"
          aria-label="סגירת ניהול מודעות"
        >
          ×
        </button>
      </div>

      <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-slate-700">
          סך הכול: {listings.length} מודעות
        </span>

        <span className="text-sm text-emerald-700 font-bold">
          פעילות: {listings.filter((item) => item.is_paused !== true).length}
        </span>

        <span className="text-sm text-amber-700 font-bold">
          מושהות: {listings.filter((item) => item.is_paused === true).length}
        </span>
      </div>



      <div className="flex flex-col flex-1 min-h-0">
  <div className="p-4 sm:px-5 border-b border-slate-100 bg-white">
    <div className="relative">
      <input
        type="text"
        value={allListingsSearch}
        onChange={(e) => setAllListingsSearch(e.target.value)}
        placeholder="חיפוש לפי כותרת, מפרסם, מיקום או קטגוריה..."
        aria-label="חיפוש בכל המודעות"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 pl-20 text-sm outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
      />

      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
        🔎
      </span>

      {allListingsSearch && (
        <button
          type="button"
          onClick={() => setAllListingsSearch('')}
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-200"
        >
          נקה
        </button>
      )}
    </div>

    <p className="mt-2 text-xs text-slate-500">
      נמצאו {filteredAdminListings.length} מתוך {listings.length} מודעות
    </p>
  </div>

  <div className="overflow-y-auto flex-1 min-h-0 p-4 sm:p-5 space-y-3">
        {filteredAdminListings.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
  <div className="text-4xl mb-3">🔎</div>
  <p className="font-bold">
    {allListingsSearch.trim()
      ? 'לא נמצאו מודעות התואמות לחיפוש'
      : 'לא נמצאו מודעות'}
  </p>
  {allListingsSearch.trim() && (
    <button
      type="button"
      onClick={() => setAllListingsSearch('')}
      className="mt-3 text-sm font-bold text-cyan-700 hover:text-cyan-900"
    >
      נקה את החיפוש
    </button>
  )}
</div>
        ) : (
          filteredAdminListings.map((listing) => {
            const isPaused = listing.is_paused === true
            const isBusy = featuredAdminLoading === listing.id

            return (
              <div
                key={listing.id}
                className={`rounded-2xl border p-4 ${
                  isPaused
                    ? 'border-amber-300 bg-amber-50/60'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 break-words">
                        {listing.title || 'ללא כותרת'}
                      </h3>

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                          isPaused
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isPaused ? '⏸ מושהית' : '● פעילה'}
                      </span>

                      {listing.is_featured === true && (
                        <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-1 text-xs font-bold">
                          ⭐ מודגשת
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 mt-2">
                      מפרסם: {listing.advertiser_name || listing.contact_name || 'משתמש רשום'}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-slate-500">
                      {listing.location && (
                        <span>📍 {listing.location}</span>
                      )}
                      {listing.category && (
                        <span>קטגוריה: {listing.category}</span>
                      )}
                      {listing.created_at && (
                        <span>
                          נוצרה: {new Date(listing.created_at).toLocaleDateString('he-IL')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(listing)}
                      className="px-3 py-2 rounded-xl border border-cyan-200 bg-white text-cyan-800 hover:bg-cyan-50 text-sm font-bold"
                    >
                      ✏️ עריכה
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleListingPause(listing)}
                      className={`px-3 py-2 rounded-xl text-sm font-bold disabled:opacity-50 ${
                        isPaused
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-amber-500 hover:bg-amber-600 text-white'
                      }`}
                    >
                      {isBusy
                        ? 'מטפל...'
                        : isPaused
                          ? '▶ הפעל'
                          : '⏸ השהה'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteListing(listing.id)}
                      className="px-3 py-2 rounded-xl border border-red-200 bg-white text-red-700 hover:bg-red-50 text-sm font-bold"
                    >
                      🗑️ מחיקה
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      </div>

      <div className="border-t border-slate-200 p-4 bg-slate-50 flex justify-end">
        <button
          type="button"
          onClick={() => setShowAllListingsAdmin(false)}
          className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold"
        >
          סגור
        </button>
      </div>
    </div>
  </div>
)}





{showFeaturedAdmin && (
  <div className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">

    <div className="w-full max-w-3xl max-h-[90vh] overflow-hidden bg-white rounded-3xl shadow-2xl border border-amber-100">

      {/* כותרת */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-100 bg-gradient-to-l from-amber-50 to-white">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-2xl bg-amber-100 flex items-center justify-center text-xl">
            ⭐
          </div>

          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              ניהול מודעות
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              הדגשת מודעות לחודש אחד
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() => setShowFeaturedAdmin(false)}
          className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xl font-bold transition"
          aria-label="סגור"
        >
          ×
        </button>

      </div>


      {/* תוכן */}
      <div className="overflow-y-auto max-h-[calc(90vh-90px)] p-4 sm:p-6">

        {filteredAdminListings.length === 0 ? (

          <div className="py-12 text-center">

            <div className="text-4xl mb-3">
              📋
            </div>

            <p className="font-bold text-slate-700">
              אין כרגע מודעות לניהול
            </p>

          </div>

        ) : (

          <div className="space-y-3">

            {listings.map((listing) => {

              const isFeaturedActive =
                listing.is_featured === true &&
                listing.featured_until &&
                new Date(listing.featured_until) > new Date()

              return (
                <div
                  key={listing.id}
                  className={`rounded-2xl border p-4 transition ${
                    isFeaturedActive
                      ? 'border-amber-300 bg-amber-50/50'
                      : 'border-slate-200 bg-white'
                  }`}
                >

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">

                    {/* פרטי המודעה */}
                    <div className="min-w-0 flex-1">

                      <div className="flex items-start gap-3">

                        <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center text-lg">
                          {isFeaturedActive ? '⭐' : '📄'}
                        </div>

                        <div className="min-w-0">

                          <h3 className="font-extrabold text-slate-900 truncate">
                            {listing.title || 'ללא כותרת'}
                          </h3>

                          <p className="text-sm text-slate-500 mt-1">
                            {listing.advertiser_name || listing.contact_name || 'משתמש רשום'}
                          </p>

                          {listing.location && (
                            <p className="text-xs text-slate-400 mt-1">
                              📍 {listing.location}
                            </p>
                          )}

                        </div>

                      </div>


                      {/* סטטוס הדגשה */}
                      {isFeaturedActive && (
                        <div className="mt-3 mr-12">

                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                            ⭐ מודעה מודגשת
                          </span>

                          <span className="mr-2 text-xs text-slate-500">
                            עד{' '}
                            {new Date(listing.featured_until).toLocaleDateString(
                              'he-IL'
                            )}
                          </span>

                        </div>
                      )}

                    </div>


                    {/* כפתור פעולה */}
                    <div className="shrink-0">

                      {isFeaturedActive ? (

                        <button
                          type="button"
                          disabled={featuredAdminLoading === listing.id}
                          onClick={() => handleUnfeatureListing(listing.id)}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {featuredAdminLoading === listing.id
  ? 'מטפל...'
  : 'הסר הדגשה'}
                        </button>

                      ) : (

                        <button
                          type="button"
                          disabled={featuredAdminLoading === listing.id}
                          onClick={() => handleFeatureListing(listing.id)}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {featuredAdminLoading === listing.id
  ? 'מטפל...'
  : '⭐ הדגש לחודש'}
                        </button>

                      )}

                    </div>

                  </div>

                </div>
              )
            })}

          </div>

        )}

      </div>

    </div>

  </div>
)}






{/* =========================================================
    מודאל אפשרויות יצירת קשר
========================================================= */}

{contactListing && (
  <div
    className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
    onClick={() => setContactListing(null)}
  >
    <div
      className="mobile-screen-panel-enter relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* פס עליון */}
      <div className="h-1.5 bg-gradient-to-l from-emerald-500 via-cyan-500 to-emerald-600" />

      {/* כותרת */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-100">

        <div className="flex items-start justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              💬
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                צור קשר עם המפרסם
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                בחרו את הדרך שנוחה לכם
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={() => setContactListing(null)}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl transition flex items-center justify-center"
            aria-label="סגירת חלון"
          >
            ×
          </button>

        </div>

        {/* שם המודעה */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3">

          <p className="text-xs font-bold text-slate-400 mb-1">
            בקשר למודעה
          </p>

          <p className="text-sm font-extrabold text-slate-800 line-clamp-2">
            {contactListing.title}
          </p>

        </div>

      </div>


      {/* אפשרויות קשר */}
      <div className="p-6">

        <div className="space-y-3">

          {/* הודעה פרטית באתר */}
          <button
            type="button"
            onClick={() => {
              if (!user) {
                setContactListing(null)
                setIsAuthModalOpen(true)
                return
              }

              setMessageContent('')
              setMessageStatus('')
              setMessageModalOpen(true)
            }}
            className="group w-full flex items-center gap-4 p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow-md transition-all"
          >

            <div className="w-11 h-11 shrink-0 rounded-xl bg-white/15 flex items-center justify-center text-xl">
              ✉️
            </div>

            <div className="flex-1 text-right">
              <div className="font-extrabold text-sm">
                שלח הודעה פרטית באתר
              </div>

              <div className="text-xs text-emerald-100 mt-0.5">
                הדרך המומלצת ליצירת קשר
              </div>
            </div>

            <span className="text-lg opacity-70 group-hover:-translate-x-1 transition-transform">
              ←
            </span>

          </button>


          {/* WhatsApp */}
          {contactListing.phone && (
            <a
              href={`https://wa.me/${contactListing.phone
                .replace(/[\s\-()+]/g, "")
                .replace(/^0/, "972")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full flex items-center gap-4 p-4 rounded-2xl bg-green-50 hover:bg-green-100 border border-green-200 text-green-800 transition-all"
            >

              <div className="w-11 h-11 shrink-0 rounded-xl bg-green-100 flex items-center justify-center text-xl">
                💬
              </div>

              <div className="flex-1 text-right">
                <div className="font-extrabold text-sm">
                  שלח הודעה ב־WhatsApp
                </div>

                <div className="text-xs text-green-600 mt-0.5">
                  פתיחת שיחה ב־WhatsApp
                </div>
              </div>

              <span className="text-lg opacity-60 group-hover:-translate-x-1 transition-transform">
                ←
              </span>

            </a>
          )}


          {/* טלפון */}
          {contactListing.phone && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">

              <div className="flex items-center gap-3">

                <div className="w-11 h-11 shrink-0 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl">
                  📞
                </div>

                <div className="flex-1 min-w-0">

                  <p className="text-xs font-bold text-slate-400 mb-0.5">
                    מספר הטלפון של המפרסם
                  </p>

                  <p
                    className="text-lg font-extrabold text-slate-900 truncate"
                    dir="ltr"
                  >
                    {contactListing.phone}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      contactListing.phone
                    )
                    alert("המספר הועתק בהצלחה")
                  }}
                  className="shrink-0 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold transition"
                >
                  📋 העתק
                </button>

              </div>

            </div>
          )}

        </div>


        {/* הערה קטנה */}
        <div className="mt-5 flex items-start gap-2 text-xs text-slate-400 leading-5">

          <span className="shrink-0">
            💡
          </span>

          <span>
            אפשר ליצור קשר ישירות דרך האתר, ב־WhatsApp או בטלפון.
          </span>

        </div>


        {/* ביטול */}
        <button
          type="button"
          onClick={() => setContactListing(null)}
          className="w-full mt-5 py-3 text-sm font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition"
        >
          ביטול
        </button>

      </div>

    </div>
  </div>
)}


{/* =========================================================
    חלון הודעות שלי
========================================================= */}

{messagesModalOpen && (
  <div
    className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setMessagesModalOpen(false)}
  >
    <div
      className="mobile-screen-panel-enter bg-white w-full max-w-2xl max-h-[88vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* =====================================================
          כותרת
      ===================================================== */}
      <div className="px-5 py-5 sm:px-6 border-b border-slate-100 bg-white">

        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">

            <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              💬
            </div>

            <div className="min-w-0">

              <div className="flex items-center gap-2">

                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  הודעות שלי
                </h2>

                {unreadMessagesCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-red-500 text-white text-[11px] font-extrabold">
                    {unreadMessagesCount}
                  </span>
                )}

              </div>

              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                השיחות שלך עם מפרסמים ומשתמשים
              </p>

            </div>

          </div>


          <button
            type="button"
            onClick={() => setMessagesModalOpen(false)}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl transition flex items-center justify-center"
            aria-label="סגירת חלון"
          >
            ×
          </button>

        </div>

      </div>


      {/* =====================================================
          תוכן
      ===================================================== */}
      <div className="p-4 sm:p-5 overflow-y-auto flex-1">

        {loadingMessages ? (

          <div className="flex flex-col items-center justify-center py-16">

            <div className="w-11 h-11 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-4" />

            <p className="text-sm font-semibold text-slate-500">
              טוען שיחות...
            </p>

          </div>

        ) : conversationList.length === 0 ? (

          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">

            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-emerald-100/40 blur-3xl pointer-events-none" />

            <div className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full bg-cyan-100/30 blur-3xl pointer-events-none" />

            <div className="relative">

              <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-3xl shadow-sm">
                💬
              </div>

              <h3 className="text-lg font-extrabold text-slate-800 mb-2">
                אין עדיין שיחות
              </h3>

              <p className="text-sm text-slate-500 max-w-sm mx-auto leading-6">
                כאשר תשלח או תקבל הודעה, השיחה תופיע כאן.
              </p>

            </div>

          </div>

        ) : (

          <div className="space-y-3">

            {conversationList.map((conversation) => (

              <div
                key={`${conversation.listingId}_${conversation.otherUserId}`}
                className={`group rounded-2xl border p-4 transition-all duration-200 ${
                  conversation.unreadCount > 0
                    ? 'border-emerald-300 bg-emerald-50/60 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-emerald-200 hover:shadow-sm'
                }`}
              >

                <div className="flex items-start gap-3 sm:gap-4">

                  {/* =================================================
                      אייקון
                  ================================================= */}
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                      conversation.unreadCount > 0
                        ? 'bg-emerald-100'
                        : 'bg-slate-100'
                    }`}
                  >
                    💬
                  </div>


                  {/* =================================================
                      תוכן
                  ================================================= */}
                  <div className="flex-1 min-w-0">

                    {/* כותרת + תאריך */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">

                      <div className="flex items-center gap-2 min-w-0">

                        <span className="font-extrabold text-slate-900">
                          שיחה פרטית
                        </span>

                        {conversation.unreadCount > 0 && (
                          <span className="shrink-0 text-[10px] font-extrabold bg-red-500 text-white px-2 py-0.5 rounded-full">
                            {conversation.unreadCount === 1
                              ? 'חדשה'
                              : `${conversation.unreadCount} חדשות`}
                          </span>
                        )}

                      </div>

                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(
                          conversation.lastCreatedAt
                        ).toLocaleString('he-IL')}
                      </span>

                    </div>


                    {/* המודעה */}
                    <div className="flex items-center gap-1.5 mt-1.5">

                      <span className="text-xs text-slate-400">
                        📋
                      </span>

                      <p className="text-xs text-slate-400 truncate">
                        מודעה #{conversation.listingId}
                      </p>

                    </div>


                    {/* הודעה אחרונה */}
                    <div className={`mt-3 rounded-xl p-3 border ${
                      conversation.unreadCount > 0
                        ? 'bg-white border-emerald-100'
                        : 'bg-slate-50 border-slate-100'
                    }`}>

                      <p className="text-sm text-slate-700 leading-6 line-clamp-2">
                        {conversation.lastMessage}
                      </p>

                    </div>


                    {/* תחתית */}
                    <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                      <span className={`text-xs ${
                        conversation.unreadCount > 0
                          ? 'text-emerald-700 font-bold'
                          : 'text-slate-400'
                      }`}>
                        {conversation.unreadCount > 0
                          ? '● יש הודעות שטרם נקראו'
                          : '✓ אין הודעות חדשות'}
                      </span>


                      <div className="flex flex-col sm:flex-row gap-2">
  <button
    type="button"
    onClick={async () => {
      if (!user) return

      setSelectedConversation({
        otherUserId: conversation.otherUserId,
        listingId: conversation.listingId
      })

      setConversationContent('')

      await loadConversation(
        conversation.otherUserId,
        conversation.listingId
      )
    }}
    className="self-stretch sm:self-auto inline-flex items-center justify-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 hover:border-emerald-200 px-4 py-2.5 rounded-xl transition-all"
  >
    פתח שיחה
    <span className="transition-transform group-hover:-translate-x-0.5">
      ←
    </span>
  </button>

  <button
    type="button"
    onClick={() => hideConversationForMe(conversation)}
    className="self-stretch sm:self-auto inline-flex items-center justify-center gap-2 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 px-4 py-2.5 rounded-xl transition-all"
  >
    הסתר שיחה
  </button>
</div>

                    </div>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>


      {/* =====================================================
          תחתית
      ===================================================== */}
      {/* תחתית חלון ההודעות */}
<div className="border-t border-slate-100 p-4 bg-slate-50">
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
    <button
      type="button"
      onClick={() => loadMyMessages()}
      className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold py-3 rounded-xl transition-all"
    >
      🔄 רענן שיחות
    </button>

    <button
      type="button"
      onClick={hideAllMessagesForMe}
      disabled={myMessages.length === 0}
      className="w-full inline-flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 font-bold py-3 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
    >
      🗑️ נקה את כל התיבה
    </button>
  </div>
</div>

    </div>
  </div>
)}


{/* =========================================================
    חלון שיחה פרטית
========================================================= */}

{selectedConversation && (
  <div
    className="fixed inset-0 z-[90] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setSelectedConversation(null)}
  >
    <div
      className="mobile-screen-panel-enter bg-white w-full max-w-2xl max-h-[88vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* =====================================================
          כותרת השיחה
      ===================================================== */}
      <div className="px-5 py-4 sm:px-6 border-b border-slate-100 bg-white">

        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">

            <div className="w-11 h-11 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              💬
            </div>

            <div className="min-w-0">

              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                שיחה פרטית
              </h2>

              <div className="flex items-center gap-1.5 mt-1">

                <span className="text-xs text-slate-400">
                  📋
                </span>

                <p className="text-xs text-slate-500 truncate">
                  מודעה #{selectedConversation.listingId}
                </p>

              </div>

            </div>

          </div>


          <button
            type="button"
            onClick={() => setSelectedConversation(null)}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl transition flex items-center justify-center"
            aria-label="סגירת שיחה"
          >
            ×
          </button>

        </div>

      </div>


      {/* =====================================================
          אזור ההודעות
      ===================================================== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50 min-h-[300px] max-h-[52vh]">

        {loadingConversation ? (

          <div className="flex items-center justify-center h-full min-h-[280px]">

            <div className="text-center">

              <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4" />

              <p className="text-sm font-semibold text-slate-500">
                טוען שיחה...
              </p>

            </div>

          </div>

        ) : conversationMessages.length === 0 ? (

          <div className="flex items-center justify-center min-h-[280px]">

            <div className="text-center">

              <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-3xl shadow-sm">
                💬
              </div>

              <h3 className="text-base font-extrabold text-slate-700 mb-1">
                עדיין אין הודעות
              </h3>

              <p className="text-sm text-slate-400">
                אפשר להיות הראשון ששולח הודעה בשיחה הזאת.
              </p>

            </div>

          </div>

        ) : (

          <div className="space-y-3">

            {conversationMessages.map((message) => {

              const isMine =
                message.sender_id === user?.id

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    isMine
                      ? 'justify-start'
                      : 'justify-end'
                  }`}
                >

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 shadow-sm ${
                      isMine
                        ? 'bg-emerald-600 text-white rounded-2xl rounded-br-md'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-bl-md'
                    }`}
                  >

                    <p className="text-sm leading-6 whitespace-pre-wrap break-words">
                      {message.content}
                    </p>

                    <div
                      className={`flex items-center gap-1.5 mt-2 ${
                        isMine
                          ? 'justify-start'
                          : 'justify-end'
                      }`}
                    >

                      <span
                        className={`text-[10px] ${
                          isMine
                            ? 'text-emerald-100'
                            : 'text-slate-400'
                        }`}
                      >
                        {new Date(
                          message.created_at
                        ).toLocaleString('he-IL')}
                      </span>

                      {isMine && (
  <span className="text-[10px] text-emerald-100">
    ג“
  </span>
)}

<button
  type="button"
  onClick={() => hideMessageForMe(message.id)}
  className={`text-[10px] underline underline-offset-2 ${
    isMine
      ? 'text-emerald-100 hover:text-white'
      : 'text-slate-400 hover:text-red-600'
  }`}
  title="הסתר הודעה מהתיבה שלך"
>
  הסתר
</button>

                    </div>

                  </div>

                </div>
              )

            })}

          </div>

        )}

      </div>


      {/* =====================================================
          אזור כתיבת הודעה
      ===================================================== */}
      <div className="border-t border-slate-100 p-4 sm:p-5 bg-white">

        <div className="relative">

          <textarea
            value={conversationContent}
            onChange={(e) =>
              setConversationContent(e.target.value)
            }
            placeholder="כתוב תשובה..."
            rows={3}
            maxLength={2000}
            disabled={
              loadingConversation ||
              isSendingConversationMessage
            }
            className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 pl-20 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 resize-none bg-slate-50 focus:bg-white transition disabled:bg-slate-100"
          />

          <button
            type="button"
            onClick={async () => {

              if (!user || !selectedConversation) {
                return
              }

              const trimmedMessage =
                conversationContent.trim()

              if (!trimmedMessage) {
                return
              }

              setIsSendingConversationMessage(true)

              try {

                const { data, error } = await supabase
                  .from('messages')
                  .insert({
                    listing_id:
                      selectedConversation.listingId,
                    sender_id: user.id,
                    receiver_id:
                      selectedConversation.otherUserId,
                    content: trimmedMessage,
                    is_read: false
                  })
                  .select()
                  .single()

                if (error) {
                  console.error(
                    'שגיאה בשליחת תשובה:',
                    error
                  )
                  return
                }

                if (data) {
                  setConversationMessages(
                    (currentMessages) => [
                      ...currentMessages,
                      data
                    ]
                  )
                }

                setConversationContent('')

                await loadMyMessages()

              } catch (error) {

                console.error(
                  'שגיאה בשליחת תשובה:',
                  error
                )

              } finally {

                setIsSendingConversationMessage(false)

              }

            }}
            disabled={
              isSendingConversationMessage ||
              !conversationContent.trim()
            }
            className="absolute left-2 bottom-2 h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-bold transition flex items-center gap-1.5"
          >
            {isSendingConversationMessage
              ? 'שולח...'
              : '📤 שלח'}
          </button>

        </div>


        <div className="flex items-center justify-between mt-2 px-1">

          <span className="text-[11px] text-slate-400">
            ההודעה תישלח למפרסם
          </span>

          <span className="text-xs text-slate-400">
            {conversationContent.length}/2000
          </span>

        </div>

      </div>

    </div>
  </div>
)}


{/* =========================================================
    מודאל כתיבת הודעה פרטית
========================================================= */}

{messageModalOpen && contactListing && (
  <div
    className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => {
      if (!isSendingMessage) {
        setMessageModalOpen(false)
      }
    }}
  >
    <div
      className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* פס עליון */}
      <div className="h-1.5 bg-gradient-to-l from-emerald-500 via-cyan-500 to-emerald-600" />


      {/* =====================================================
          כותרת
      ===================================================== */}
      <div className="px-5 py-5 sm:px-6 border-b border-slate-100">

        <div className="flex items-start justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">

            <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              ✉️
            </div>

            <div className="min-w-0">

              <h2 className="text-xl font-extrabold text-slate-900">
                שליחת הודעה פרטית
              </h2>

              <p className="text-sm text-slate-500 mt-1 truncate">
                שלחו הודעה למפרסם
              </p>

            </div>

          </div>


          <button
            type="button"
            onClick={() => {
              if (!isSendingMessage) {
                setMessageModalOpen(false)
              }
            }}
            disabled={isSendingMessage}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl transition flex items-center justify-center disabled:opacity-50"
            aria-label="סגירת חלון"
          >
            ×
          </button>

        </div>


        {/* המודעה */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3">

          <div className="flex items-start gap-2">

            <span className="shrink-0 text-sm">
              📋
            </span>

            <div className="min-w-0">

              <p className="text-xs font-bold text-slate-400 mb-1">
                בקשר למודעה
              </p>

              <p className="text-sm font-extrabold text-slate-800 line-clamp-2">
                {contactListing.title}
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          תוכן
      ===================================================== */}
      <div className="p-5 sm:p-6">

        {/* הודעת מערכת */}
        {messageStatus && (
          <div
            className={`mb-5 rounded-2xl px-4 py-3.5 text-sm font-semibold border ${
              messageStatus.startsWith("שגיאה")
                ? "bg-red-50 text-red-700 border-red-100"
                : "bg-emerald-50 text-emerald-700 border-emerald-100"
            }`}
          >
            <div className="flex items-start gap-2">

              <span>
                {messageStatus.startsWith("שגיאה")
                  ? "⚠️"
                  : "✅"}
              </span>

              <span>
                {messageStatus}
              </span>

            </div>
          </div>
        )}


        {/* שדה הודעה */}
        <div>

          <div className="flex items-center justify-between mb-2">

            <label
              htmlFor="private-message"
              className="text-sm font-extrabold text-slate-800"
            >
              ההודעה שלך
            </label>

            <span className="text-xs text-slate-400">
              עד 2,000 תווים
            </span>

          </div>


          <textarea
            id="private-message"
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
            placeholder="כתוב כאן את ההודעה שלך למפרסם..."
            rows={7}
            maxLength={2000}
            disabled={isSendingMessage}
            className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 text-sm leading-6 text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 resize-none bg-slate-50 focus:bg-white transition disabled:bg-slate-100"
          />


          <div className="flex items-center justify-between mt-2 px-1">

            <span className="text-[11px] text-slate-400">
              ההודעה תישלח באופן פרטי למפרסם
            </span>

            <span className="text-xs text-slate-400">
              {messageContent.length}/2000
            </span>

          </div>

        </div>


        {/* כפתורים */}
        <div className="grid grid-cols-2 gap-3 mt-6">

          <button
            type="button"
            onClick={() => {
              if (!isSendingMessage) {
                setMessageModalOpen(false)
              }
            }}
            disabled={isSendingMessage}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-xl transition disabled:opacity-50"
          >
            ביטול
          </button>


          <button
            type="button"
            onClick={async () => {

              if (!user) {
                setMessageStatus("שגיאה: יש להתחבר כדי לשלוח הודעה.")
                return
              }

              const trimmedMessage =
                messageContent.trim()

              if (!trimmedMessage) {
                setMessageStatus("שגיאה: יש לכתוב הודעה לפני השליחה.")
                return
              }

              if (!contactListing.user_id) {
                setMessageStatus(
                  "שגיאה: לא נמצא מזהה המשתמש של מפרסם המודעה."
                )
                return
              }

              if (contactListing.user_id === user.id) {
                setMessageStatus(
                  "שגיאה: לא ניתן לשלוח הודעה לעצמך."
                )
                return
              }

              setIsSendingMessage(true)
              setMessageStatus('')

              try {

                const { error } = await supabase
                  .from('messages')
                  .insert({
                    listing_id: contactListing.id,
                    sender_id: user.id,
                    receiver_id: contactListing.user_id,
                    content: trimmedMessage,
                    is_read: false
                  })

                if (error) {
                  console.error(
                    "שגיאה בשליחת הודעה:",
                    error
                  )
                  throw error
                }

                setMessageStatus(
                  "ההודעה נשלחה בהצלחה! ✓"
                )

                setMessageContent('')

                setTimeout(() => {
                  setMessageModalOpen(false)
                  setContactListing(null)
                  setMessageStatus('')
                }, 1200)

              } catch (error) {

                console.error(error)

                setMessageStatus(
                  "שגיאה: לא ניתן לשלוח את ההודעה כרגע. נסה שוב."
                )

              } finally {

                setIsSendingMessage(false)

              }

            }}
            disabled={isSendingMessage}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2"
          >
            {isSendingMessage
              ? 'שולח...'
              : '✉️ שלח הודעה'}
          </button>

        </div>

      </div>

    </div>
  </div>
)}





{showWelcomePopup && (
  <div
    className="fixed inset-0 z-[110] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
    onClick={() => setShowWelcomePopup(false)}
  >
    <div
      className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl border border-emerald-100"
      onClick={(e) => e.stopPropagation()}
      dir="rtl"
    >
      {/* פס צבע עליון */}
      <div className="h-2 bg-gradient-to-l from-emerald-500 via-teal-500 to-cyan-500" />

      {/* סגירה */}
      <button
        type="button"
        onClick={() => setShowWelcomePopup(false)}
        aria-label="סגירה"
        className="absolute left-4 top-5 z-10 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center text-xl transition"
      >
        ×
      </button>

      <div className="px-6 py-7 sm:px-8 sm:py-8 text-center">
        <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-4xl shadow-sm">
          📢
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
          יש לך משהו להציע?
        </h2>

        <p className="mt-2 text-lg font-bold text-emerald-600">
          פרסם עכשיו בחינם!
        </p>

        <p className="mt-4 text-sm sm:text-base leading-7 text-slate-600">
          יש לך עבודה קטנה, שירות, חפץ למכירה,
          למסירה או להחלפה?
          <br />
          פרסם את המודעה שלך ב<strong>כסף כיס</strong> ותן לאנשים
          בסביבה למצוא אותך.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-600">
          <div className="rounded-xl bg-emerald-50 px-3 py-2.5">
            🟢 פרסום בחינם
          </div>

          <div className="rounded-xl bg-teal-50 px-3 py-2.5">
            📍 מקומי
          </div>

          <div className="rounded-xl bg-cyan-50 px-3 py-2.5">
            ⚡ פשוט ומהיר
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
  setShowWelcomePopup(false)

  if (!user) {
    setPendingPublishAfterAuth(true)
  }

  handleOpenPublishModal()
}}
          className="mt-6 w-full h-13 min-h-[52px] rounded-2xl bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-white font-black text-lg shadow-[0_6px_20px_rgba(217,119,6,0.25)] transition-all"
        >
          📢 צור מודעה בחינם
        </button>

        {!user && (
          <p className="mt-4 text-xs text-slate-500">
            כבר יש לך חשבון?{' '}
            <button
              type="button"
              onClick={() => {
                setShowWelcomePopup(false)
                setAuthMode('login')
                setIsAuthModalOpen(true)
              }}
              className="font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
            >
              התחבר
            </button>
          </p>
        )}
      </div>
    </div>
  </div>
)}





      {/* =========================================================
    מודאל התחברות / הרשמה
========================================================= */}

{isAuthModalOpen && (
  <div
    className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setIsAuthModalOpen(false)}
  >
    <div
      className="mobile-screen-panel-enter relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* פס עליון */}
      <div className="h-1.5 bg-gradient-to-l from-emerald-500 via-cyan-500 to-emerald-600" />


      {/* =====================================================
          כותרת
      ===================================================== */}
      <div className="px-6 pt-7 pb-5 text-center">

        <button
          type="button"
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-5 left-5 w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 text-lg transition flex items-center justify-center"
          aria-label="סגירת חלון"
        >
          ×
        </button>


        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-3xl shadow-sm">
          💰
        </div>

        <h3 className="text-2xl font-extrabold text-slate-900">
          {authMode === 'login'
            ? 'התחברות למערכת'
            : 'הרשמה למערכת'}
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          {authMode === 'login'
            ? 'התחברו כדי לפרסם מודעות, לשלוח הודעות ולנהל את הפעילות שלכם.'
            : 'צרו חשבון והתחילו להשתמש בכסף כיס.'}
        </p>

      </div>


      {/* =====================================================
          תוכן
      ===================================================== */}
      <div className="px-6 pb-6">

        {/* שגיאה */}
        {authError && (
          <div className="mb-4 rounded-2xl bg-red-50 border border-red-100 px-4 py-3">

            <div className="flex items-start gap-2">

              <span className="shrink-0">
                ⚠️
              </span>

              <p className="text-sm font-semibold text-red-700 leading-5">
                {authError}
              </p>

            </div>

          </div>
        )}


        {/* Google */}
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full py-3.5 px-4 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 transition-all text-slate-700 shadow-sm"
        >
          <span className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-base">
            🌐
          </span>

          <span>
            התחבר באמצעות Google
          </span>
        </button>


        {/* מפריד */}
        <div className="relative flex items-center gap-3 my-5">

          <div className="flex-1 border-t border-slate-200" />

          <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
            או באמצעות אימייל
          </span>

          <div className="flex-1 border-t border-slate-200" />

        </div>


        {/* טופס */}
        <form
          onSubmit={handleAuth}
          className="space-y-4"
        >

          {/* אימייל */}
          <div>

            <label className="block text-sm font-bold text-slate-700 mb-2">
              כתובת אימייל
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
            />

          </div>


          {/* סיסמה */}
          <div>

            <label className="block text-sm font-bold text-slate-700 mb-2">
              סיסמה
            </label>

            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="לפחות 6 תווים"
              className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
            />

          </div>


          {/* כפתור */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-2xl font-extrabold text-sm transition-all shadow-sm hover:shadow-md mt-2"
          >
            {isSubmitting
              ? 'מעבד...'
              : authMode === 'login'
                ? 'התחבר לחשבון'
                : 'הירשם כעת'}
          </button>

        </form>


        {/* מעבר התחברות / הרשמה */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-center">

          {authMode === 'login' ? (

            <p className="text-sm text-slate-500">

              אין לך חשבון עדיין?{' '}

              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup')
                  setAuthError('')
                }}
                className="text-emerald-600 font-extrabold hover:text-emerald-700 hover:underline transition"
              >
                הירשם כאן
              </button>

            </p>

          ) : (

            <p className="text-sm text-slate-500">

              כבר רשום במערכת?{' '}

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login')
                  setAuthError('')
                }}
                className="text-emerald-600 font-extrabold hover:text-emerald-700 hover:underline transition"
              >
                התחבר כאן
              </button>

            </p>

          )}

        </div>

      </div>

    </div>
  </div>
)}


{/* =========================================================
    מודאל פרסום מודעה חדשה
========================================================= */}

{isModalOpen && (
  <div
    className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setIsModalOpen(false)}
  >
    <div
      className="mobile-screen-panel-enter relative bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* פס עליון */}
      <div className="h-1.5 shrink-0 bg-gradient-to-l from-emerald-500 via-cyan-500 to-emerald-600" />


      {/* =====================================================
          כותרת
      ===================================================== */}
      <div className="px-5 py-5 sm:px-6 border-b border-slate-100 bg-white shrink-0">

        <div className="flex items-start justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">

            <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              📢
            </div>

            <div className="min-w-0">

              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                פרסום מודעה חדשה
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                ספרו לקהילה מה אתם מציעים או מה אתם מחפשים
              </p>

            </div>

          </div>


          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl transition flex items-center justify-center"
            aria-label="סגירת חלון"
          >
            ×
          </button>

        </div>

      </div>


      {/* =====================================================
          טופס
      ===================================================== */}
      <div className="overflow-y-auto flex-1">

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-5"
        >

          {/* =================================================
              פרטי המודעה
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm">
                📝
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  פרטי המודעה
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  תנו למודעה כותרת ברורה ובחרו את סוגה
                </p>
              </div>

            </div>


            {/* כותרת */}
            <div className="mb-4">

              <label className="block text-sm font-bold text-slate-700 mb-2">
                כותרת המודעה *
              </label>

              <input
                type="text"
                name="title"
                required
                placeholder="למשל: דרוש בייביסיטר לערב / תיקון צבע בסלון"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
              />

            </div>


            {/* סוג + קטגוריה */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* סוג המודעה */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  סוג המודעה
                </label>

                <select
  name="listing_type"
  value={formData.listing_type}
  onChange={handleChange}
  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-700 transition"
>
  {formData.category === 'חפצים' ? (
    <>
      <option value="item_offer">
        🟠 מציע פריט
      </option>

      <option value="item_request">
        🟣 מחפש פריט
      </option>
    </>
  ) : (
    <>
      <option value="offer">
        🟢 מציע שירות
      </option>

      <option value="request">
        🔵 מחפש שירות
      </option>
    </>
  )}
</select>

              </div>


              {/* קטגוריה */}
<div>

  <label className="block text-sm font-bold text-slate-700 mb-2">
    קטגוריה
  </label>

  <div className="relative">
    <select
      name="category"
      value={formData.category}
      onChange={handleChange}
      className={`w-full px-4 py-3.5 pr-11 border rounded-2xl appearance-none focus:outline-none focus:ring-2 transition text-sm font-medium ${
        formData.category === 'חפצים'
          ? 'border-orange-300 bg-orange-50 text-orange-800 focus:ring-orange-200'
          : 'border-slate-200 bg-white text-slate-700 focus:ring-emerald-200 focus:border-emerald-400'
      }`}
    >
      {categories.map((category) => (
        <option key={category} value={category}>
          {category === 'חפצים' ? '📦  חפצים' : category}
        </option>
      ))}
    </select>

    {/* חץ */}
    <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">
      <svg
        className="w-4 h-4"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 111.08 1.04l-4.25-4.51a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>

    {/* סימון כשחפצים נבחר */}
    {formData.category === 'חפצים' && (
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-sm pointer-events-none">
        📦
      </div>
    )}
  </div>

  {formData.category === 'חפצים' && (

    <div className="mt-4">

      <label className="block text-sm font-bold text-slate-700 mb-2">

        מצב המוצר

      </label>

      <select

        name="item_condition"

        value={formData.item_condition || ''}

        onChange={handleChange}

        className="w-full px-4 py-3.5 border border-orange-200 rounded-2xl bg-orange-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-200"

      >

        <option value="">בחרו את מצב המוצר</option>

        <option value="new">חדש</option>

        <option value="used">משומש</option>

        <option value="defective">תקול או מקולקל</option>

      </select>

    </div>

  )}
{formData.listing_type === 'offer' && formData.category !== 'חפצים' && (
  <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/60 p-4">
    <div className="mb-1 text-sm font-extrabold text-slate-800">
      מה רמת הניסיון שלך בשירות הזה?
    </div>
    <p className="mb-3 text-xs text-slate-600">
      בחר את האפשרות שמתארת אותך בצורה הטובה ביותר.
    </p>
    <div className="space-y-2">
      {[
        {
          value: 'beginner',
          title: 'מתחיל / לומד',
          description: 'יש לי ידע בסיסי ואני מוכן לעזור ולצבור ניסיון.'
        },
        {
          value: 'knowledgeable',
          title: 'בעל ידע ויכולת לעזור',
          description: 'אני יודע לבצע את העבודה, גם אם איני בעל מקצוע מוסמך.'
        },
        {
          value: 'experienced',
          title: 'מנוסה',
          description: 'יש לי ניסיון מעשי ואני יודע לבצע את השירות באופן עצמאי.'
        },
        {
          value: 'professional',
          title: 'בעל מקצוע',
          description: 'אני עוסק בתחום באופן מקצועי. הכשרה או הסמכה, ככל שישנן, אפשר לציין בתיאור.'
        }
      ].map((level) => (
        <label
          key={level.value}
          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
            formData.service_level === level.value
              ? 'border-teal-500 bg-white ring-1 ring-teal-300'
              : 'border-slate-200 bg-white hover:border-teal-300'
          }`}
        >
          <input
            type="radio"
            name="service_level"
            value={level.value}
            checked={formData.service_level === level.value}
            onChange={handleChange}
            className="mt-1 accent-teal-600"
          />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-800">
              {level.title}
            </span>
            <span className="mt-1 block text-xs leading-5 text-slate-600">
              {level.description}
            </span>
          </span>
        </label>
      ))}
      {formData.service_level && (
        <button
          type="button"
          onClick={() => setFormData((prev) => ({ ...prev, service_level: '' }))}
          className="text-xs font-semibold text-slate-500 underline"
        >
          הסרת הבחירה
        </button>
      )}
    </div>
  </div>
)}

  {/* קטגוריות נוספות */}
  <div className="mt-3">

    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-bold text-slate-500">
        קטגוריות נוספות
      </span>

      <span className="text-[11px] text-slate-400">
        עד 2 נוספות
      </span>
    </div>

    {/* קטגוריות שנבחרו */}
    {Array.isArray(formData.categories) &&
      formData.categories.filter((cat) => cat !== formData.category).length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {formData.categories
            .filter((cat) => cat !== formData.category)
            .map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    categories: prev.categories.filter(
                      (item) => item !== cat
                    )
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition"
              >
                <span>{cat}</span>
                <span className="text-emerald-500 text-sm leading-none">
                  ×
                </span>
              </button>
            ))}
        </div>
      )}

    {/* בחירת קטגוריה נוספת */}
    {(!Array.isArray(formData.categories) ||
      formData.categories.length < 3) && (
      <select
        value=""
        onChange={(e) => {
          const value = e.target.value

          if (!value) return

          setFormData((prev) => {
            const current = Array.isArray(prev.categories)
              ? prev.categories
              : [prev.category]

            if (current.includes(value) || current.length >= 3) {
              return prev
            }

            return {
              ...prev,
              categories: [...current, value]
            }
          })
        }}
        className="w-full px-4 py-3 border border-dashed border-slate-300 rounded-xl bg-white text-sm text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition"
      >
        <option value="">+ הוסף קטגוריה נוספת</option>

        {categories
          .filter(
            (cat) =>
              !formData.categories?.includes(cat) &&
              cat !== 'חפצים'
          )
          .map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
      </select>
    )}

  </div>

</div>


            </div>

          </div>


          {/* =================================================
              מחיר + מיקום
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm">
                📍
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  מחיר ומיקום
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  עזרו למשתמשים להבין מה התמורה והיכן השירות ניתן
                </p>
              </div>

            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* מחיר */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  מחיר (₪)
                </label>

                <input
                  type="number"
                  name="price"
                  placeholder="למשל: 150"
                  value={formData.price}
                  onChange={handleChange}
                  disabled={
  formData.payment_type === 'barter' ||
  formData.payment_type === 'free'
}
                  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition disabled:bg-slate-100 disabled:text-slate-400"
                />

                {formData.payment_type === 'barter' && (
                  <p className="text-xs text-amber-600 mt-2">
                    🔄 בברטר אין צורך לציין מחיר
                  </p>
                )}
                {formData.payment_type === 'free' && (
  <p className="text-xs text-emerald-600 mt-2">
    🎁 פריט זה יימסר בחינם
  </p>
)}

              </div>


              {/* עיר / אזור */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  עיר / אזור
                </label>

                <div className="relative">

                  <input
  type="text"
  name="location"
  value={formData.location}
  onFocus={() => setLocationDropdownOpen(true)}
  onChange={(e) => {
    handleChange(e)
    setLocationDropdownOpen(true)
  }}
  placeholder="הקלד עיר או יישוב..."
  autoComplete="off"
  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
/>

                  {locationDropdownOpen && formData.location.trim().length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-60 overflow-y-auto">

                      {israeliLocations
                        .filter((location) =>
                          location
                            .toLowerCase()
                            .includes(
                              formData.location.trim().toLowerCase()
                            )
                        )
                        .slice(0, 12)
                        
.map((location) => (
  <button
    key={location}
    type="button"
    onClick={() => {
      setFormData((previous) => ({
        ...previous,
        location
      }))
      setLocationDropdownOpen(false)
    }}
    className="w-full text-right px-4 py-3 text-sm text-slate-700 hover:bg-[#FFF3E0] hover:text-[#B45309] transition border-b border-slate-100 last:border-b-0"
  >
    📍 {location}
  </button>
))}

                      {israeliLocations.filter((location) =>
                        location
                          .toLowerCase()
                          .includes(
                            formData.location.trim().toLowerCase()
                          )
                      ).length === 0 && (
                        <div className="px-4 py-3 text-sm text-slate-500">
                          לא נמצא יישוב מתאים
                        </div>
                      )}

                    </div>
                  )}

                </div>

                <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => handleSetGpsLocation('advertiser')}
                      className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
                    >
                      📍 קביעת מיקום המפרסם
                    </button>
                    <p className="mt-1 text-xs text-slate-500">
                      {formData.advertiser_latitude != null && formData.advertiser_longitude != null
                        ? '✓ מיקום המפרסם נשמר'
                        : 'לא הוגדר מיקום מפרסם'}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleSetGpsLocation('service')}
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-bold text-sky-800 transition hover:bg-sky-50"
                    >
                      📍 קביעת מיקום השירות / הפריט
                    </button>
                    <p className="mt-1 text-xs text-slate-500">
                      {formData.service_location_is_precise === true &&
                       formData.latitude != null &&
                       formData.longitude != null
                        ? '✓ מיקום השירות / הפריט נשמר'
                        : 'לא הוגדר מיקום מדויק לשירות / לפריט'}
                    </p>
                  </div>
                </div>

              </div>

            </div>

          </div>


          {/* =================================================
              אופן התמורה
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-sm">
                💵
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  אופן התמורה
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  בחרו כיצד תרצו לקבל או להציע תמורה
                </p>
              </div>

            </div>


            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">

              {/* תשלום */}
              <button
                type="button"
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    payment_type: 'cash'
                  }))
                }
                className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
                  formData.payment_type === 'cash'
                    ? 'border-[#D97706] bg-[#FFF3E0] text-[#B45309] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-[#D97706] hover:bg-[#FFF3E0]'
                }`}
              >
                <span className="text-xl">
                  💵
                </span>

                <span className="block mt-1.5">
                  תשלום
                </span>
              </button>


              {/* ברטר */}
              <button
                type="button"
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    payment_type: 'barter',
                    price: ''
                  }))
                }
                className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
                  formData.payment_type === 'barter'
                    ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50/40'
                }`}
              >
                <span className="text-xl">
                  🔄
                </span>

                <span className="block mt-1.5">
                  ברטר
                </span>
              </button>


              {/* תשלום או ברטר */}
              <button
                type="button"
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    payment_type: 'cash_or_barter'
                  }))
                }
                className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
                  formData.payment_type === 'cash_or_barter'
                    ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-purple-200 hover:bg-purple-50/40'
                }`}
              >
                <span className="text-xl">
                  💵🔄
                </span>

                <span className="block mt-1.5">
                  תשלום או ברטר
                </span>
              </button>


              {formData.category === 'חפצים' && (
  <button
    type="button"
    onClick={() =>
      setFormData((previous) => ({
        ...previous,
        payment_type: 'free',
        price: ''
      }))
    }
    className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
      formData.payment_type === 'free'
        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
        : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/40'
    }`}
  >
    <span className="text-xl">
      🎁
    </span>

    <span className="block mt-1.5">
      למסירה בחינם
    </span>
  </button>
)}

            </div>




            {formData.payment_type === 'barter' && (
              <div className="mt-3 rounded-xl bg-amber-50 border border-amber-100 px-3.5 py-2.5">
                <p className="text-xs text-amber-700 font-medium leading-5">
                  🔄 המודעה מיועדת לברטר. ציין בתיאור מה תרצה לקבל בתמורה.
                </p>
              </div>
            )}

            {formData.payment_type === 'cash_or_barter' && (
              <div className="mt-3 rounded-xl bg-purple-50 border border-purple-100 px-3.5 py-2.5">
                <p className="text-xs text-purple-700 font-medium leading-5">
                  💵🔄 ניתן להציע תשלום או שירות / מוצר בתמורה.
                </p>
              </div>
            )}

          </div>


          {/* =================================================
              תמונות
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center text-sm">
                🖼️
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  תמונות
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  הוסיפו תמונה ראשית ועד 4 תמונות נוספות
                </p>
              </div>

            </div>


            {/* תמונה ראשית */}
            <div className="mb-4">

              <label className="block text-sm font-bold text-slate-700 mb-2">
                תמונה ראשית
              </label>

              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setImageFile(e.target.files[0] || null)
                  }
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 file:cursor-pointer"
                />

                <p className="text-xs text-slate-400 mt-2">
                  התמונה הזו תופיע כתמונה הראשית של המודעה.
                </p>

              </div>

            </div>


            {/* תמונות נוספות */}
            <div>

              <label className="block text-sm font-bold text-slate-700 mb-2">
                תמונות נוספות
              </label>

              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const selectedFiles = Array.from(
                      e.target.files || []
                    )

                    setAdditionalImageFiles((previousFiles) => {
                      const combinedFiles = [
                        ...previousFiles,
                        ...selectedFiles
                      ]

                      return combinedFiles.slice(0, 4)
                    })

                    e.target.value = ''
                  }}
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 file:cursor-pointer"
                />

                {additionalImageFiles.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">

                    {additionalImageFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm"
                      >

                        <img
                          src={URL.createObjectURL(file)}
                          alt={`תמונה נוספת ${index + 1}`}
                          className="w-full h-24 object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setAdditionalImageFiles((previousFiles) =>
                              previousFiles.filter(
                                (_, fileIndex) =>
                                  fileIndex !== index
                              )
                            )
                          }}
                          className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center text-sm font-bold shadow-md transition"
                          title="הסר תמונה"
                        >
                          ×
                        </button>

                      </div>
                    ))}

                  </div>
                )}

                <p className="text-xs text-slate-400 mt-2">
                  ניתן להוסיף עד 4 תמונות נוספות.
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
              תיאור
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center text-sm">
                ✍️
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  תיאור המודעה
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  הוסיפו פרטים שיעזרו לאחרים להבין בדיוק מה נדרש
                </p>
              </div>

            </div>


            <textarea
              name="description"
              rows="5"
              placeholder={
                formData.payment_type === 'barter'
                  ? 'פרט מה אתה מציע ומה תרצה לקבל בתמורה...'
                  : 'פרט מה העבודה כוללת, ימים, שעות וכו\'...'
              }
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm leading-6 text-slate-800 placeholder:text-slate-400 resize-none transition"
            ></textarea>

          </div>


          {/* =================================================
              איש קשר
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-sm">
                👤
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  פרטי קשר
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  איך יוכלו ליצור איתכם קשר בנוגע למודעה
                </p>
              </div>

            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* שם */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  שם איש קשר
                </label>

                <input
                  type="text"
                  name="contact_name"
                  placeholder="שמך"
                  value={formData.contact_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
                />

              </div>


              {/* טלפון */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  מספר טלפון
                </label>

                <input
                  type="tel"
                  name="phone"
                  placeholder="050-0000000"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
                />

              </div>

            </div>
            <div className="mt-4">
              <label className="block text-sm font-bold text-slate-700 mb-2">
                אתר המפרסם (לא חובה)
              </label>
              <input
                type="text"
                name="website_url"
                inputMode="url"
                placeholder="https://example.com"
                value={formData.website_url}
                onChange={handleChange}
                className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
              />
            </div>

          </div>


          {/* =================================================
              כפתורי פעולה
          ================================================= */}

          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-4 bg-white/95 backdrop-blur-md border-t border-slate-100 flex gap-3">

            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
            >
              ביטול
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-[1.5] py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm hover:shadow-md transition-all"
            >
              {isSubmitting
                ? 'מפרסם...'
                : '📢 פרסם כעת'}
            </button>

          </div>

        </form>

      </div>

    </div>
  </div>
)}



 {/* =========================================================
    מודאל עריכת מודעה
========================================================= */}

{isEditModalOpen && (
  <div
    className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    onClick={() => setIsEditModalOpen(false)}
  >
    <div
      className="mobile-screen-panel-enter relative bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
    >

      {/* פס עליון */}
      <div className="h-1.5 shrink-0 bg-gradient-to-l from-emerald-500 via-cyan-500 to-emerald-600" />


      {/* =====================================================
          כותרת
      ===================================================== */}
      <div className="px-5 py-5 sm:px-6 border-b border-slate-100 bg-white shrink-0">

        <div className="flex items-start justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">

            <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              ✏️
            </div>

            <div className="min-w-0">

              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                עריכת מודעה
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                עדכנו את פרטי המודעה ושמרו את השינויים
              </p>

            </div>

          </div>


          <button
            type="button"
            onClick={() => setIsEditModalOpen(false)}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xl transition flex items-center justify-center"
            aria-label="סגירת חלון"
          >
            ×
          </button>

        </div>

      </div>


      {/* =====================================================
          תוכן הטופס
      ===================================================== */}
      <div className="overflow-y-auto flex-1">

        <form
          onSubmit={handleUpdateListing}
          className="p-5 sm:p-6 space-y-5"
        >

          {/* =================================================
              סוג המודעה
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm">
                📢
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  סוג המודעה
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  האם אתם מציעים שירות או מחפשים עזרה?
                </p>
              </div>

            </div>


            <div
  className={
    formData.category === 'חפצים'
      ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
      : 'grid grid-cols-1 sm:grid-cols-2 gap-3'
  }
>

  {formData.category === 'חפצים' ? (
    <>

      {/* מציע פריט */}
      <button
        type="button"
        onClick={() =>
          setFormData((prev) => ({
            ...prev,
            listing_type: 'item_offer'
          }))
        }
        className={`p-4 rounded-2xl border-2 text-sm font-bold transition-all ${
          formData.listing_type === 'item_offer'
            ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:bg-orange-50/40'
        }`}
      >
        <span className="block text-xl mb-1">
          🟠
        </span>

        מציע פריט
      </button>


      {/* מחפש פריט */}
      <button
        type="button"
        onClick={() =>
          setFormData((prev) => ({
            ...prev,
            listing_type: 'item_request'
          }))
        }
        className={`p-4 rounded-2xl border-2 text-sm font-bold transition-all ${
          formData.listing_type === 'item_request'
            ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-purple-200 hover:bg-purple-50/40'
        }`}
      >
        <span className="block text-xl mb-1">
          🟣
        </span>

        מחפש פריט
      </button>

    </>
  ) : (
    <>

      {/* מציע שירות */}
      <button
        type="button"
        onClick={() =>
          setFormData((prev) => ({
            ...prev,
            listing_type: 'offer'
          }))
        }
        className={`p-4 rounded-2xl border-2 text-sm font-bold transition-all ${
          formData.listing_type === 'offer'
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/40'
        }`}
      >
        <span className="block text-xl mb-1">
          🟢
        </span>

        מציע שירות
      </button>


      {/* מחפש שירות */}
      <button
        type="button"
        onClick={() =>
          setFormData((prev) => ({
            ...prev,
            listing_type: 'request'
          }))
        }
        className={`p-4 rounded-2xl border-2 text-sm font-bold transition-all ${
          formData.listing_type === 'request'
            ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/40'
        }`}
      >
        <span className="block text-xl mb-1">
          🔵
        </span>

        מחפש שירות
      </button>

    </>
  )}

</div>

          </div>


          {/* =================================================
              פרטי המודעה
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm">
                📝
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  פרטי המודעה
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  עדכנו את הכותרת והקטגוריה
                </p>
              </div>

            </div>


            {/* כותרת */}
            <div className="mb-4">

              <label className="block text-sm font-bold text-slate-700 mb-2">
                כותרת המודעה *
              </label>

              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 transition"
              />

            </div>


            {/* קטגוריה */}
            <div>

              <label className="block text-sm font-bold text-slate-700 mb-2">
                קטגוריה
              </label>

              <div className="relative">
  <select
    name="category"
    value={formData.category}
    onChange={handleChange}
    className={`w-full px-4 py-3.5 pr-11 border rounded-2xl appearance-none focus:outline-none focus:ring-2 transition text-sm font-medium ${
      formData.category === 'חפצים'
        ? 'border-orange-300 bg-orange-50 text-orange-800 focus:ring-orange-200'
        : 'border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:ring-emerald-200 focus:border-emerald-400'
    }`}
  >
    {categories.map((category) => (
      <option key={category} value={category}>
        {category === 'חפצים' ? '📦  חפצים' : category}
      </option>
    ))}
  </select>

  {/* חץ */}
  <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">
    <svg
      className="w-4 h-4"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51A.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  </div>

  {/* סימון כאשר חפצים נבחר */}
  {formData.category === 'חפצים' && (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-sm pointer-events-none">
      📦
    </div>
  )}
</div>


            {formData.category === 'חפצים' && (


              <div className="mt-4">


                <label className="block text-sm font-bold text-slate-700 mb-2">


                  מצב המוצר


                </label>


                <select


                  name="item_condition"


                  value={formData.item_condition || ''}


                  onChange={handleChange}


                  className="w-full px-4 py-3.5 border border-orange-200 rounded-2xl bg-orange-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-200"


                >


                  <option value="">בחרו את מצב המוצר</option>


                  <option value="new">חדש</option>


                  <option value="used">משומש</option>


                  <option value="defective">תקול או מקולקל</option>


                </select>


              </div>


            )}
{formData.listing_type === 'offer' && formData.category !== 'חפצים' && (
  <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/60 p-4">
    <div className="mb-1 text-sm font-extrabold text-slate-800">
      מה רמת הניסיון שלך בשירות הזה?
    </div>
    <p className="mb-3 text-xs text-slate-600">
      בחר את האפשרות שמתארת אותך בצורה הטובה ביותר.
    </p>
    <div className="space-y-2">
      {[
        {
          value: 'beginner',
          title: 'מתחיל / לומד',
          description: 'יש לי ידע בסיסי ואני מוכן לעזור ולצבור ניסיון.'
        },
        {
          value: 'knowledgeable',
          title: 'בעל ידע ויכולת לעזור',
          description: 'אני יודע לבצע את העבודה, גם אם איני בעל מקצוע מוסמך.'
        },
        {
          value: 'experienced',
          title: 'מנוסה',
          description: 'יש לי ניסיון מעשי ואני יודע לבצע את השירות באופן עצמאי.'
        },
        {
          value: 'professional',
          title: 'בעל מקצוע',
          description: 'אני עוסק בתחום באופן מקצועי. הכשרה או הסמכה, ככל שישנן, אפשר לציין בתיאור.'
        }
      ].map((level) => (
        <label
          key={level.value}
          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
            formData.service_level === level.value
              ? 'border-teal-500 bg-white ring-1 ring-teal-300'
              : 'border-slate-200 bg-white hover:border-teal-300'
          }`}
        >
          <input
            type="radio"
            name="service_level"
            value={level.value}
            checked={formData.service_level === level.value}
            onChange={handleChange}
            className="mt-1 accent-teal-600"
          />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-800">
              {level.title}
            </span>
            <span className="mt-1 block text-xs leading-5 text-slate-600">
              {level.description}
            </span>
          </span>
        </label>
      ))}
      {formData.service_level && (
        <button
          type="button"
          onClick={() => setFormData((prev) => ({ ...prev, service_level: '' }))}
          className="text-xs font-semibold text-slate-500 underline"
        >
          הסרת הבחירה
        </button>
      )}
    </div>
  </div>
)}


            {/* קטגוריות נוספות */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-700">
                    קטגוריות נוספות
                  </span>
                  <span className="text-[11px] text-slate-400">
                    עד 2 נוספות
                  </span>
                </div>
              </div>

              {/* קטגוריות שנבחרו */}
              {Array.isArray(formData.categories) &&
                formData.categories.filter((cat) => cat !== formData.category).length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.categories
                      .filter((cat) => cat !== formData.category)
                      .map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              categories: prev.categories.filter(
                                (item) => item !== cat
                              )
                            }))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition"
                        >
                          <span>{cat}</span>
                          <span className="text-emerald-500 text-sm leading-none">
                            ×
                          </span>
                        </button>
                      ))}
                  </div>
                )}

              {/* בחירת קטגוריה נוספת */}
              {(!Array.isArray(formData.categories) ||
                formData.categories.length < 3) && (
                <select
                  value=""
                  onChange={(e) => {
                    const value = e.target.value

                    if (!value) return

                    setFormData((prev) => {
                      const current = Array.isArray(prev.categories)
                        ? prev.categories
                        : [prev.category]

                      if (current.includes(value) || current.length >= 3) {
                        return prev
                      }

                      return {
                        ...prev,
                        categories: [...current, value]
                      }
                    })
                  }}
                  className="w-full px-4 py-3 border border-dashed border-slate-300 rounded-xl bg-white text-sm text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition"
                >
                  <option value="">+ הוסף קטגוריה נוספת</option>

                  {categories
                    .filter(
                      (cat) =>
                        !formData.categories?.includes(cat) &&
                        cat !== 'חפצים'
                    )
                    .map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                </select>
              )}
            </div>

            </div>

          </div>


          {/* =================================================
              מחיר + מיקום
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center text-sm">
                📍
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  מחיר ומיקום
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  עדכנו את המחיר ואת אזור השירות
                </p>
              </div>

            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* מחיר */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  מחיר (₪)
                </label>


                  <input
  type="number"
  name="price"
  value={formData.price}
  onChange={handleChange}
  disabled={
    formData.payment_type === 'barter' ||
    formData.payment_type === 'free'
  }
  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 transition disabled:bg-slate-100 disabled:text-slate-400"
/>
{formData.payment_type === 'free' && (
  <p className="text-xs text-emerald-600 mt-2">
    🎁 פריט זה יימסר בחינם
  </p>
)}

              </div>


              {/* עיר / אזור */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  עיר / אזור
                </label>

                <select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-700 transition"
                >
                  <option value="">
                    בחר עיר / יישוב
                  </option>

                  {israeliLocations.map((location) => (
                    <option
                      key={location}
                      value={location}
                    >
                      {location}
                    </option>
                  ))}
                </select>

                <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => handleSetGpsLocation('advertiser')}
                      className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
                    >
                      📍 קביעת מיקום המפרסם
                    </button>
                    <p className="mt-1 text-xs text-slate-500">
                      {formData.advertiser_latitude != null && formData.advertiser_longitude != null
                        ? '✓ מיקום המפרסם נשמר'
                        : 'לא הוגדר מיקום מפרסם'}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleSetGpsLocation('service')}
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-bold text-sky-800 transition hover:bg-sky-50"
                    >
                      📍 קביעת מיקום השירות / הפריט
                    </button>
                    <p className="mt-1 text-xs text-slate-500">
                      {formData.service_location_is_precise === true &&
                       formData.latitude != null &&
                       formData.longitude != null
                        ? '✓ מיקום השירות / הפריט נשמר'
                        : 'לא הוגדר מיקום מדויק לשירות / לפריט'}
                    </p>
                  </div>
                </div>

              </div>

            </div>

          </div>



{/* =================================================
    אופן התמורה
================================================= */}

<div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

  <div className="flex items-center gap-2 mb-4">

    <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-sm">
      💵
    </span>

    <div>
      <h3 className="text-sm font-extrabold text-slate-800">
        אופן התמורה
      </h3>

      <p className="text-xs text-slate-400 mt-0.5">
        בחרו כיצד תרצו לקבל או להציע תמורה
      </p>
    </div>

  </div>


  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">

    {/* תשלום */}
    <button
      type="button"
      onClick={() =>
        setFormData((previous) => ({
          ...previous,
          payment_type: 'cash'
        }))
      }
      className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
        formData.payment_type === 'cash'
          ? 'border-[#D97706] bg-[#FFF3E0] text-[#B45309] shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-[#D97706] hover:bg-[#FFF3E0]'
      }`}
    >
      <span className="text-xl">
        💵
      </span>

      <span className="block mt-1.5">
        תשלום
      </span>
    </button>


    {/* ברטר */}
    <button
      type="button"
      onClick={() =>
        setFormData((previous) => ({
          ...previous,
          payment_type: 'barter',
          price: ''
        }))
      }
      className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
        formData.payment_type === 'barter'
          ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-amber-200 hover:bg-amber-50/40'
      }`}
    >
      <span className="text-xl">
        🔄
      </span>

      <span className="block mt-1.5">
        ברטר
      </span>
    </button>


    {/* תשלום או ברטר */}
    <button
      type="button"
      onClick={() =>
        setFormData((previous) => ({
          ...previous,
          payment_type: 'cash_or_barter'
        }))
      }
      className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
        formData.payment_type === 'cash_or_barter'
          ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-purple-200 hover:bg-purple-50/40'
      }`}
    >
      <span className="text-xl">
        💵🔄
      </span>

      <span className="block mt-1.5">
        תשלום או ברטר
      </span>
        </button>

    {formData.category === 'חפצים' && (
      <button
        type="button"
        onClick={() =>
          setFormData((previous) => ({
            ...previous,
            payment_type: 'free',
            price: ''
          }))
        }
        className={`px-2 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${
          formData.payment_type === 'free'
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/40'
        }`}
      >
        <span className="text-xl">
          🎁
        </span>

        <span className="block mt-1.5">
          למסירה בחינם
        </span>
      </button>
    )}

  </div>


  {formData.payment_type === 'barter' && (
    <div className="mt-3 rounded-xl bg-amber-50 border border-amber-100 px-3.5 py-2.5">
      <p className="text-xs text-amber-700 font-medium leading-5">
        🔄 המודעה מיועדת לברטר. ציין בתיאור מה תרצה לקבל בתמורה.
      </p>
    </div>
  )}


  {formData.payment_type === 'cash_or_barter' && (
    <div className="mt-3 rounded-xl bg-purple-50 border border-purple-100 px-3.5 py-2.5">
      <p className="text-xs text-purple-700 font-medium leading-5">
        💵🔄 ניתן להציע תשלום או שירות / מוצר בתמורה.
      </p>
    </div>
  )}

</div>



          {/* =================================================
              תמונה ראשית
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center text-sm">
                🖼️
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  תמונה ראשית
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  החליפו או הסירו את התמונה הראשית
                </p>
              </div>

            </div>


            {editingListing?.image_url && !removeMainImage && (
              <div className="relative mb-4 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">

                <img
                  src={
                    imageFile
                      ? URL.createObjectURL(imageFile)
                      : editingListing.image_url
                  }
                  alt="תמונה ראשית"
                  className="w-full h-48 object-cover"
                />

                <button
                  type="button"
                  onClick={() => {
                    setRemoveMainImage(true)
                    setImageFile(null)
                  }}
                  className="absolute top-3 left-3 w-9 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center font-bold shadow-md transition"
                  title="הסר תמונה ראשית"
                >
                  ×
                </button>

                {imageFile && (
                  <div className="absolute bottom-3 right-3 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                    תמונה חדשה
                  </div>
                )}

              </div>
            )}


            {removeMainImage && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-2xl p-3.5 text-sm text-red-700 flex items-center justify-between gap-3">

                <span className="font-medium">
                  🗑️ התמונה הראשית תוסר בשמירה
                </span>

                <button
                  type="button"
                  onClick={() => setRemoveMainImage(false)}
                  className="shrink-0 text-xs font-bold text-red-700 hover:text-red-900 underline"
                >
                  ביטול
                </button>

              </div>
            )}


            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0] || null

                  if (file) {
                    setImageFile(file)
                    setRemoveMainImage(false)
                  }
                }}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 file:cursor-pointer"
              />

              <p className="text-xs text-slate-400 mt-2">
                בחר תמונה חדשה אם ברצונך להחליף את התמונה הראשית.
              </p>

            </div>

          </div>


          {/* =================================================
              תמונות נוספות
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center justify-between mb-4">

              <div className="flex items-center gap-2">

                <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm">
                  🖼️
                </span>

                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    תמונות נוספות
                  </h3>

                  <p className="text-xs text-slate-400 mt-0.5">
                    ניהול התמונות הנוספות של המודעה
                  </p>
                </div>

              </div>

              <span className="inline-flex items-center justify-center min-w-[40px] px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-slate-600">
                {existingAdditionalImages.length}/4
              </span>

            </div>


            {/* תמונות קיימות */}
            {existingAdditionalImages.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mb-4">

                {existingAdditionalImages.map(
                  (imageUrl, index) => (
                    <div
                      key={`${imageUrl}-${index}`}
                      className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm"
                    >

                      <img
                        src={imageUrl}
                        alt={`תמונה נוספת ${index + 1}`}
                        className="w-full h-32 object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setExistingAdditionalImages(
                            (previousImages) =>
                              previousImages.filter(
                                (_, imageIndex) =>
                                  imageIndex !== index
                              )
                          )
                        }}
                        className="absolute top-2 left-2 w-8 h-8 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center font-bold shadow-md transition"
                        title="מחק תמונה"
                      >
                        ×
                      </button>

                    </div>
                  )
                )}

              </div>
            )}


            {/* תמונות חדשות */}
            {additionalImageFiles.length > 0 && (
              <div className="mb-4">

                <div className="text-xs font-bold text-emerald-700 mb-2">
                  תמונות חדשות שנבחרו
                </div>

                <div className="grid grid-cols-2 gap-3">

                  {additionalImageFiles.map(
                    (file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="relative rounded-2xl overflow-hidden border border-emerald-200 bg-emerald-50 shadow-sm"
                      >

                        <img
                          src={URL.createObjectURL(file)}
                          alt={`תמונה חדשה ${index + 1}`}
                          className="w-full h-32 object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setAdditionalImageFiles(
                              (previousFiles) =>
                                previousFiles.filter(
                                  (_, fileIndex) =>
                                    fileIndex !== index
                                )
                            )
                          }}
                          className="absolute top-2 left-2 w-8 h-8 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center font-bold shadow-md transition"
                          title="הסר תמונה"
                        >
                          ×
                        </button>

                        <div className="absolute bottom-2 right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow">
                          חדשה
                        </div>

                      </div>
                    )
                  )}

                </div>

              </div>
            )}


            {/* הוספת תמונות */}
            {existingAdditionalImages.length +
              additionalImageFiles.length < 4 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4">

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {

                    const selectedFiles = Array.from(
                      e.target.files || []
                    )

                    const remainingSlots =
                      4 -
                      existingAdditionalImages.length -
                      additionalImageFiles.length

                    const filesToAdd =
                      selectedFiles.slice(
                        0,
                        remainingSlots
                      )

                    setAdditionalImageFiles(
                      (previousFiles) => [
                        ...previousFiles,
                        ...filesToAdd
                      ]
                    )

                    e.target.value = ''

                  }}
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 file:cursor-pointer"
                />

                <p className="text-xs text-slate-400 mt-2">
                  ניתן להוסיף עד 4 תמונות נוספות בסך הכול.
                </p>

              </div>
            )}


            {existingAdditionalImages.length +
              additionalImageFiles.length >= 4 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-3.5 py-2.5">

                <p className="text-xs text-emerald-700 font-semibold">
                  ✓ הגעת למקסימום של 4 תמונות נוספות.
                </p>

              </div>
            )}

          </div>


          {/* =================================================
              תיאור
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center text-sm">
                ✍️
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  תיאור המודעה
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  עדכנו את הפרטים והמידע למשתמשים
                </p>
              </div>

            </div>


            <textarea
              name="description"
              rows="5"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm leading-6 text-slate-800 placeholder:text-slate-400 resize-none transition"
            />

          </div>


          {/* =================================================
              פרטי קשר
          ================================================= */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-sm">
                👤
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  פרטי קשר
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  עדכנו את פרטי הקשר של המודעה
                </p>
              </div>

            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* שם */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  שם איש קשר
                </label>

                <input
                  type="text"
                  name="contact_name"
                  value={formData.contact_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 transition"
                />

              </div>


              {/* טלפון */}
              <div>

                <label className="block text-sm font-bold text-slate-700 mb-2">
                  מספר טלפון
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 transition"
                />

              </div>

            </div>
            <div className="mt-4">
              <label className="block text-sm font-bold text-slate-700 mb-2">
                אתר המפרסם (לא חובה)
              </label>
              <input
                type="text"
                name="website_url"
                inputMode="url"
                placeholder="https://example.com"
                value={formData.website_url}
                onChange={handleChange}
                className="w-full px-4 py-3.5 border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-sm text-slate-800 placeholder:text-slate-400 transition"
              />
            </div>

          </div>


          {/* =================================================
              כפתורי פעולה
          ================================================= */}

          <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-4 bg-white/95 backdrop-blur-md border-t border-slate-100 flex gap-3">

            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="flex-1 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
            >
              ביטול
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-[1.5] py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm hover:shadow-md transition-all"
            >
              {isSubmitting
                ? 'מעדכן...'
                : '✓ שמור שינויים'}
            </button>

          </div>

        </form>

      </div>

    </div>
  </div>
)}




{isHowItWorksOpen && (
  <div
    className="fixed inset-0 z-[100] bg-slate-950/60 flex items-center justify-center p-0 sm:p-4"
    onClick={() => setIsHowItWorksOpen(false)}
  >
    <div
      className="w-full max-w-3xl h-full sm:h-auto sm:max-h-[92vh] overflow-hidden bg-white shadow-2xl flex flex-col"
      onClick={(e) => e.stopPropagation()}
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-4 px-5 sm:px-8 py-5 border-b border-slate-200 shrink-0">
        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            איך כסף כיס עובד?
          </h2>
          <p className="text-base sm:text-lg text-slate-600 mt-2 leading-7">
            לוח מקומי שמחבר בין אנשים שמציעים עבודות, שירותים ופריטים לבין מי שמחפש אותם בסביבה שלו.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsHowItWorksOpen(false)}
          className="w-10 h-10 shrink-0 text-slate-600 hover:text-slate-950 text-3xl leading-none transition"
          aria-label="סגור"
        >
          ×
        </button>
      </div>

      <div className="overflow-y-auto flex-1">
        <div className="px-5 sm:px-8 py-3">

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">📍</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">מוצאים דברים קרוב לבית</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  בחרו את המיקום שמעניין אתכם כדי למצוא מודעות באזור המתאים. אפשר להשתמש באפשרות זיהוי המיקום, לבחור עיר באופן ידני ולצמצם את החיפוש לפי מרחק. כך תוכלו להתמקד בהזדמנויות ובאנשים שנמצאים בקרבתכם, במקום לחפש בכל הארץ.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">🔧</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">עבודות קטנות ושירותים</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  צריכים עזרה או מחפשים עבודה קטנה? תוכלו לחפש שירות שמישהו מציע, או לפרסם שירות משלכם. למשל, תיקונים בבית, ניקיון, שיעורים פרטיים, שמירה על ילדים או טיול עם כלב. אפשר גם לפרסם שאתם מחפשים אדם שיבצע עבודה מסוימת. כתבו מה נדרש, הוסיפו פרטים ברורים וציינו את האזור הרלוונטי.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">📦</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">קטגוריית חפצים — לקנות, למסור או להחליף</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  בקטגוריית חפצים אפשר לפרסם פריטים במחיר נמוך, להציע דברים למסירה או למצוא פריטים שאפשר להחליף. אולי יש בבית משהו שכבר אינכם צריכים, אבל מישהו אחר ישמח לקבל? פרסמו מודעה עם תיאור ברור ומחיר או תנאי החלפה, אם ישנם. חיפוש לפי מיקום עוזר למצוא פריטים בסביבה ולתאם ישירות עם המפרסם.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">🔎</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">מחפשים לפי קטגוריה</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  כדי להגיע למודעות המתאימות לכם, בחרו קטגוריה, השתמשו בחיפוש וצרו שילוב של מסננים לפי הצורך. אם אתם מחפשים שירות מסוים, התמקדו בתחום הרלוונטי; אם אתם מחפשים פריט, עברו לקטגוריית חפצים. אפשר לעיין במודעות, לקרוא את הפרטים ולבדוק את מיקום המפרסם לפני שפונים אליו.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">💰</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">תשלום, ברטר או שילוב ביניהם</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  לא כל עסקה חייבת להתבצע באותה צורה. בהתאם לאפשרויות שבמודעה, אפשר להציע תשלום כספי, החלפת שירותים או פריטים (ברטר), או שילוב של תשלום וברטר. חשוב לתאם מראש את התנאים, המחיר ומה כל צד מצפה לקבל, כדי למנוע אי־הבנות.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">✍️</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">איך מפרסמים מודעה?</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  בחרו אם אתם מציעים שירות או פריט, או מחפשים שירות או פריט. הוסיפו כותרת ברורה, תיאור שמסביר מה אתם מציעים או צריכים, מיקום ופרטי מחיר או החלפה לפי העניין. כדאי להוסיף מידע שימושי שיעזור לאנשים להבין במה מדובר ולדעת אם המודעה מתאימה להם.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">💬</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">יוצרים קשר ישירות</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  מצאתם מודעה מעניינת? פתחו אותה, קראו את הפרטים ופנו למפרסם באמצעות אפשרויות יצירת הקשר הזמינות במודעה. תוכלו לשאול שאלות, לברר פרטים ולתאם את המשך התהליך ישירות ביניכם. לפני שסוגרים, מומלץ לוודא שכל הפרטים והתנאים ברורים לשני הצדדים.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">♡</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">שומרים מודעות למועדפים</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  רוצים לחזור למודעה מאוחר יותר? שמרו אותה במועדפים כדי למצוא אותה בקלות בהמשך. כך תוכלו לעקוב אחרי מודעות שמעניינות אתכם בלי לחפש אותן מחדש בכל פעם.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">🤝</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">מקומי, פשוט וישיר</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  כסף כיס נועד לעזור לאנשים למצוא הזדמנויות, שירותים ופריטים בסביבה שלהם, ולאפשר למי שיש לו משהו להציע להגיע למי שצריך אותו. מפרסמים מודעה, מחפשים לפי הצורך ויוצרים קשר ישירות — כדי להפוך את העזרה ההדדית והעסקאות הקטנות לפשוטות ונגישות יותר.
                </p>
              </div>
            </div>
          </section>

          <section className="py-5 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <span className="text-2xl shrink-0" aria-hidden="true">❤️</span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#244D3A]">לייק או מועדפים — מה ההבדל?</h3>
                <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                  שתי האפשרויות עוזרות לכם לסמן מודעות, אבל לכל אחת מטרה אחרת.
                </p>

                <div className="mt-4 rounded-xl bg-[#E7F3E9] border border-[#C6DFCC] p-4">
                  <h4 className="font-bold text-[#244D3A]">❤️ לייק — מפרגנים למודעה</h4>
                  <p className="mt-1 text-base text-slate-700 leading-7">
                    לחצו על הלב כדי לפרגן למודעה. הלייק מתווסף למספר שמופיע ליד הלב ומשותף למשתמשים באתר. כדי לתת לייק צריך להתחבר לחשבון.
                  </p>
                </div>

                <div className="mt-3 rounded-xl bg-[#FFF3E0] border border-[#F2D2A8] p-4">
                  <h4 className="font-bold text-[#9A4D12]">⭐ מועדפים — שומרים להמשך</h4>
                  <p className="mt-1 text-base text-slate-700 leading-7">
                    לחצו על הכוכב כדי לשמור מודעה ברשימת המועדפים האישית שלכם, ולמצוא אותה בקלות כשתרצו לחזור אליה. המועדפים נפרדים מהלייקים.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="px-5 sm:px-8 py-4 border-t border-slate-200 shrink-0 flex justify-start">
        <button
          type="button"
          onClick={() => setIsHowItWorksOpen(false)}
          className="px-5 py-2.5 text-base font-bold text-slate-900 hover:bg-slate-100 transition"
        >
          סגירה
        </button>
      </div>
    </div>
  </div>
)}

{isContactModalOpen && (
  <ContactPage
    isModal
    onClose={() => setIsContactModalOpen(false)}
  />
)}
{isTermsModalOpen && (
  <TermsPage
    isModal
    onClose={() => setIsTermsModalOpen(false)}
  />
)}
{isPrivacyModalOpen && (
  <PrivacyPage
    isModal
    onClose={() => setIsPrivacyModalOpen(false)}
  />
)}
{/* =========================================================
    FOOTER
========================================================= */}

<footer className="mt-12 bg-[#142B2A] text-white">
  <div className="max-w-5xl mx-auto px-4 py-10 sm:py-12">

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 items-start">

      {/* לוגו ותיאור */}
      <div className="text-center md:text-right">
        <div className="flex items-center justify-center md:justify-start gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-2xl">
            💰
          </div>

          <span className="text-xl font-extrabold text-white">
            כסף כיס
          </span>
        </div>

        <p className="text-sm text-slate-300 mt-3 leading-6">
          לוח עבודות, שירותים ופריטים מקומיים
        </p>

        <p className="text-xs text-slate-400 mt-1">
          מפרסמים, מחפשים ומתחברים.
        </p>
      </div>


      {/* שיתוף האתר */}
      <div className="text-center">
        <h3 className="text-sm font-extrabold text-white mb-2">
          📣 שתפו את כסף כיס
        </h3>

        <p className="text-xs text-slate-400 leading-5 mb-4">
          מכירים מישהו שמחפש עבודה או שירות?
          <br />
          שתפו את הלוח והגיעו לעוד אנשים.
        </p>

        <div className="flex items-center justify-center gap-2 flex-wrap">

          {/* WhatsApp */}
          <button
            type="button"
            onClick={() => {
              const text =
                'כסף כיס – לוח עבודות, שירותים ופריטים מקומיים. מצאו עבודה, שירות או פריט בסביבה שלכם, או פרסמו בעצמכם:'
              const url = window.location.origin

              window.open(
                `https://wa.me/?text=${encodeURIComponent(
                  `${text} ${url}`
                )}`,
                '_blank',
                'noopener,noreferrer'
              )
            }}
            className="w-10 h-10 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-400/20 flex items-center justify-center text-lg transition hover:-translate-y-0.5"
            aria-label="שתף בוואטסאפ"
            title="שתף בוואטסאפ"
          >
            💬
          </button>


          {/* Facebook */}
          <button
            type="button"
            onClick={() => {
              const url = window.location.origin

              window.open(
                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  url
                )}`,
                '_blank',
                'width=600,height=500,noopener,noreferrer'
              )
            }}
            className="w-10 h-10 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-400/20 flex items-center justify-center text-lg font-bold transition hover:-translate-y-0.5"
            aria-label="שתף בפייסבוק"
            title="שתף בפייסבוק"
          >
            f
          </button>


          {/* Telegram */}
          <button
            type="button"
            onClick={() => {
              const url = window.location.origin
              const text = 'כסף כיס – לוח עבודות, שירותים ופריטים מקומיים'

              window.open(
                `https://t.me/share/url?url=${encodeURIComponent(
                  url
                )}&text=${encodeURIComponent(text)}`,
                '_blank',
                'noopener,noreferrer'
              )
            }}
            className="w-10 h-10 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-400/20 flex items-center justify-center text-lg transition hover:-translate-y-0.5"
            aria-label="שתף בטלגרם"
            title="שתף בטלגרם"
          >
            ✈️
          </button>


          {/* העתקת קישור */}
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  window.location.origin
                )
                alert('הקישור לאתר הועתק בהצלחה.')
              } catch (error) {
                console.error('שגיאה בהעתקת הקישור:', error)
                alert('לא הצלחנו להעתיק את הקישור.')
              }
            }}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/15 flex items-center justify-center text-lg transition hover:-translate-y-0.5"
            aria-label="העתק קישור לאתר"
            title="העתק קישור"
          >
            🔗
          </button>

        </div>
      </div>


      {/* ניווט */}
      <div className="text-center md:text-right">
        <h3 className="text-sm font-extrabold text-white mb-3">
          קישורים
        </h3>

        <nav className="flex flex-col gap-2.5 text-sm">
          <Link
            to="/"
            className="text-slate-400 hover:text-[#F5B942] transition"
          >
            לוח המודעות
          </Link>

          <a
            href="/מאמרים/"
            className="text-slate-400 hover:text-[#F5B942] transition text-right"
          >
            מאמרים ומדריכים
          </a>

          <button
  type="button"
  onClick={() => navigate('/why-kesef-kis', { state: { backgroundLocation: location } })}
  className="text-slate-400 hover:text-[#F5B942] transition text-right"
>
  למה כסף כיס?
</button>

          <button
  type="button"
  onClick={() => navigate('/contact', { state: { backgroundLocation: location } })}
  className="text-slate-400 hover:text-[#F5B942] transition text-right"
>
  צור קשר
</button>

          <button
  type="button"
  onClick={() => navigate('/terms', { state: { backgroundLocation: location } })}
  className="text-slate-400 hover:text-[#F5B942] transition text-right"
>
  תנאי שימוש
</button>

          <button
  type="button"
  onClick={() => navigate('/privacy', { state: { backgroundLocation: location } })}
  className="text-slate-400 hover:text-[#F5B942] transition text-right"
>
  מדיניות פרטיות
</button>
        </nav>
      </div>

    </div>


    {/* תחתית */}
    <div className="border-t border-white/15 mt-9 pt-5 text-center">
      <p className="text-xs text-slate-400">
        © {new Date().getFullYear()} כסף כיס. כל הזכויות שמורות.
      </p>
    </div>

  </div>
</footer>


{/* Mobile bottom navigation */}
<nav
  aria-label="ניווט ראשי"
  className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200"
  dir="rtl"
>
  <div className="grid grid-cols-5 min-h-[66px] pb-[env(safe-area-inset-bottom)]">
    <button
      type="button"
      onClick={() => {
        setCurrentView('home')
        setMobileProfileOpen(false)
      }}
      aria-label="ראשי"
      aria-current={currentView === 'home' ? 'page' : undefined}
      className={`relative flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-bold border-l border-slate-100 ${
        currentView === 'home' ? 'text-[#2563EB]' : 'text-slate-500'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
      </svg>
      <span>ראשי</span>
    </button>



    <button
      type="button"
      onClick={() => {
        setCurrentView(currentView === 'favorites' ? 'home' : 'favorites')
        setMobileProfileOpen(false)
      }}
      aria-label="מועדפים"
      aria-current={currentView === 'favorites' ? 'page' : undefined}
      className={`relative flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-bold border-l border-slate-100 ${
        currentView === 'favorites' ? 'text-[#2563EB]' : 'text-slate-500'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
      </svg>
      {favoriteListings.length > 0 && (
        <span className="absolute top-1 right-1/2 translate-x-5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#2563EB] text-white text-[8px] flex items-center justify-center">
          {favoriteListings.length > 99 ? '99+' : favoriteListings.length}
        </span>
      )}
      <span>מועדפים</span>
    </button>

    <button
      type="button"
      onClick={() => {
        setMobileProfileOpen(false)
        handleOpenPublishModal()
      }}
      aria-label="פרסום מודעה"
      className="flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-bold border-l border-slate-100 text-[#2563EB]"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-5 h-5">
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span>פרסום</span>
    </button>

    <button
      type="button"
      onClick={() => {
        setMobileProfileOpen(false)
        if (user) {
          setMessagesModalOpen(true)
        } else {
          setAuthMode('login')
          setIsAuthModalOpen(true)
        }
      }}
      aria-label="הודעות"
      className="relative flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-bold border-l border-slate-100 text-slate-500"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
      </svg>
      {user && unreadMessagesCount > 0 && (
        <span className="absolute top-1 right-1/2 translate-x-5 min-w-[15px] h-[15px] px-1 rounded-full bg-red-500 text-white text-[8px] flex items-center justify-center">
          {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
        </span>
      )}
      <span>הודעות</span>
    </button>

    <button
      type="button"
      onClick={() => setMobileProfileOpen(true)}
      aria-label="פרופיל"
      aria-expanded={mobileProfileOpen}
      className={`flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-bold ${
        mobileProfileOpen ? 'text-[#2563EB]' : 'text-slate-500'
      }`}
    >
      {user?.user_metadata?.avatar_url ? (
        <img
          src={user.user_metadata.avatar_url}
          alt=""
          className="w-5 h-5 rounded-full object-cover"
        />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
        </svg>
      )}
      <span>פרופיל</span>
    </button>
  </div>
</nav>

{/* Mobile profile drawer */}
{mobileProfileOpen && (
  <div
    className="sm:hidden fixed inset-0 z-[60] bg-black/40"
    dir="rtl"
    onClick={() => setMobileProfileOpen(false)}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-label="תפריט פרופיל"
      className="mobile-screen-panel-enter absolute inset-0 h-dvh w-full max-h-none overflow-y-auto rounded-none border-0 bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-4">
        <strong className="text-slate-900">החשבון שלי</strong>
        <button
          type="button"
          onClick={() => setMobileProfileOpen(false)}
          aria-label="סגירה"
          className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-5 h-5">
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        </button>
      </div>

      {user ? (
        <>
          <div className="flex items-center gap-4 border-b border-slate-100 bg-blue-50/60 px-5 py-5">
            {user.user_metadata?.avatar_url ? (
              <img
                src={user.user_metadata.avatar_url}
                alt=""
                className="h-16 w-16 rounded-full border-2 border-white object-cover shadow-md ring-2 ring-blue-100"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-blue-100 font-bold text-blue-700 shadow-sm ring-2 ring-blue-100">
                {user.email?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate text-lg font-bold text-slate-900">
                {user.user_metadata?.full_name || user.user_metadata?.name || 'המשתמש שלי'}
              </div>
              <div className="truncate text-sm text-slate-500">{user.email}</div>
              <div className="mt-2 inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-semibold text-blue-700">מחובר</div>
            </div>
          </div>

          <div className="space-y-1 p-3">
            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                setIsHowItWorksOpen(true)
              }}
              className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
            >
              איך זה עובד?
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                setCurrentView(currentView === 'my-listings' ? 'home' : 'my-listings')
              }}
              className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
            >
              המודעות שלי
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                setCurrentView(currentView === 'liked' ? 'home' : 'liked')
              }}
              className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
            >
              מודעות שאהבתי
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                setCurrentView(currentView === 'favorites' ? 'home' : 'favorites')
              }}
              className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
            >
              המועדפים שלי
              {favoriteListings.length > 0 && (
                <span className="mr-2 text-xs text-slate-400">
                  ({favoriteListings.length})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                handleOpenPublishModal()
              }}
              className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
            >
              פרסום מודעה
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                setMessagesModalOpen(true)
              }}
              className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
            >
              הודעות
              {unreadMessagesCount > 0 && (
                <span className="mr-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] text-white">
                  {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
                </span>
              )}
            </button>

            {isAdmin && (
              <>
                <div className="my-4 border-t border-slate-200" />
                <button
                  type="button"
                  onClick={async () => {
                    setMobileProfileOpen(false)
                    setShowReportsAdmin(true)
                    await fetchReports()
                  }}
                  className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
                >
                  ניהול דיווחים
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileProfileOpen(false)
                    setShowFeaturedAdmin(true)
                  }}
                  className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
                >
                  ניהול מודעות מקודמות
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileProfileOpen(false)
                    await fetchListings()
                    setShowAllListingsAdmin(true)
                  }}
                  className="w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
                >
                  ניהול כל המודעות
                </button>
                <a
                  href="/%D7%A0%D7%99%D7%94%D7%95%D7%9C-%D7%A4%D7%A8%D7%A1%D7%95%D7%9E%D7%99%D7%9D"
                  onClick={() => setMobileProfileOpen(false)}
                  className="block w-full rounded-xl border border-transparent px-4 py-3.5 text-right text-sm font-semibold text-slate-700 transition-colors hover:border-blue-100 hover:bg-blue-50 active:bg-blue-100"
                >
                  ניהול פרסומים
                </a>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-200 bg-slate-50/70 p-3">
            <label className="flex min-h-[76px] w-full cursor-pointer items-center gap-3 rounded-xl border border-blue-100 bg-white p-3 text-right text-sm font-bold text-blue-700 shadow-sm transition-colors hover:bg-blue-50 active:bg-blue-100">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  setMobileProfileOpen(false)
                  handleUpdateAvatar(e)
                }}
                className="hidden"
              />
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl">
                📷
              </span>
              <span className="min-w-0">
                החלפת תמונת פרופיל
              </span>
            </label>

            <button
              type="button"
              onClick={() => {
                setMobileProfileOpen(false)
                handleLogout()
              }}
              className="flex min-h-[76px] w-full items-center gap-3 rounded-xl border border-red-100 bg-white p-3 text-right text-sm font-bold text-red-600 shadow-sm transition-colors hover:bg-red-50 active:bg-red-100"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xl">
                ↪
              </span>
              <span className="min-w-0">
                התנתקות
              </span>
            </button>
          </div>
        </>
      ) : (
        <div className="p-4">
          <p className="mb-3 text-sm text-slate-600">התחברו כדי לנהל את החשבון והמודעות שלכם.</p>
          <button
            type="button"
            onClick={() => {
              setMobileProfileOpen(false)
              setAuthMode('login')
              setIsAuthModalOpen(true)
            }}
            className="w-full rounded-xl bg-[#2563EB] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] active:bg-blue-800"
          >
            התחברות / הרשמה
          </button>
        </div>
      )}
    </section>
  </div>
)}

{/* =========================================================
    ANALYTICS CONSENT
========================================================= */}

{analyticsConsent === '' && (
  <div className="fixed bottom-[calc(66px+env(safe-area-inset-bottom))] sm:bottom-0 left-0 right-0 z-50 p-3 sm:p-4">

    <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">

      {/* פס עליון */}
      <div className="h-1 bg-gradient-to-l from-emerald-500 via-cyan-500 to-emerald-600" />

      <div className="p-4 md:p-5">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          {/* טקסט */}
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
                🔒
              </span>

              <h3 className="font-extrabold text-slate-900">
                פרטיות ושימוש בנתוני גלישה
              </h3>
            </div>

            <p className="text-sm text-slate-600 leading-6">
              אנו משתמשים ב-Google Analytics כדי להבין כיצד משתמשים באתר
              ולשפר אותו. ניתן לאשר או לדחות שימוש זה.
              השימוש באתר עצמו אינו תלוי בהסכמה.
            </p>
          </div>


          {/* כפתורים */}
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">

            <button
              onClick={() => {
                localStorage.setItem(
                  'kesefkis-analytics-consent',
                  'accepted'
                )
                setAnalyticsConsent('accepted')
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition"
            >
              אישור ניתוח נתונים
            </button>

            <button
              onClick={() => {
                localStorage.setItem(
                  'kesefkis-analytics-consent',
                  'rejected'
                )
                setAnalyticsConsent('rejected')
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition"
            >
              דחייה
            </button>

            <Link
              to="/privacy"
              className="px-5 py-2.5 rounded-xl text-center text-[#B45309] font-bold text-sm hover:bg-[#FFF3E0] transition"
            >
              מדיניות פרטיות
            </Link>

          </div>

        </div>

      </div>
    </div>
  </div>
)}


    </div>
  )
}

function ContactPage({ isModal = false, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')


const handleSubmit = async (e) => {
    e.preventDefault()

    setSuccess('')
    setError('')

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      setError('נא למלא את כל השדות.')
      return
    }

    setSending(true)

    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        'send-contact-email',
        {
          body: {
            name: formData.name,
            email: formData.email,
            subject: formData.subject,
            message: formData.message
          }
        }
      )

      if (invokeError) {
        throw invokeError
      }

      if (data?.error) {
        throw new Error(data.error)
      }

      setSuccess('הפנייה נשלחה בהצלחה! נחזור אליך בהקדם.')

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      })
    } catch (err) {
      console.error('שגיאה בשליחת טופס צור קשר:', err)

      setError(
        err?.message ||
        'אירעה שגיאה בשליחת הפנייה. נסה שוב בעוד כמה רגעים.'
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div dir="rtl" className={isModal ? "fixed inset-0 z-[120] bg-slate-950/60 flex items-center justify-center p-0 sm:p-4" : "min-h-screen bg-slate-50 text-slate-900"} onClick={isModal ? onClose : undefined}>
      <div className={isModal ? "w-full max-w-3xl h-full sm:h-auto sm:max-h-[92vh] overflow-y-auto bg-white shadow-2xl" : "max-w-4xl mx-auto px-4 py-10 md:py-16"} onClick={isModal ? (e) => e.stopPropagation() : undefined}>

        {!isModal && (<div className="mb-8"><Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition">חזרה ללוח המודעות</Link></div>)}

        <div className={isModal ? "relative bg-white overflow-hidden" : "bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"}>

          <div className={isModal ? "relative px-5 sm:px-8 py-5 border-b border-slate-200 bg-white text-slate-900" : "bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-10 md:px-10 text-white"}>
{isModal && (
  <button
    type="button"
    onClick={onClose}
    className="absolute left-4 top-4 z-10 w-10 h-10 text-slate-600 hover:text-slate-950 text-3xl leading-none transition"
    aria-label="סגור"
  >
    ×
  </button>
)}
            <div className="text-4xl mb-4">
              💬
            </div>

            <h1 className={isModal ? "text-2xl sm:text-3xl font-extrabold mb-3" : "text-3xl md:text-4xl font-extrabold mb-3"}>
              צור קשר
            </h1>

            <p className={isModal ? "text-base sm:text-lg text-slate-600 leading-8" : "text-emerald-50 text-base md:text-lg leading-8"}>
              יש לך שאלה, הצעה לשיפור או דיווח על בעיה?
              אפשר לשלוח לנו הודעה ישירות דרך הטופס.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={isModal ? "px-5 sm:px-8 py-5 space-y-6" : "p-6 md:p-10 space-y-6"}
          >

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  שם
                </label>

                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value
                    })
                  }
                  placeholder="השם שלך"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#D97706] focus:ring-2 focus:ring-orange-100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  אימייל
                </label>

                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value
                    })
                  }
                  placeholder="name@example.com"
                  dir="ltr"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#D97706] focus:ring-2 focus:ring-orange-100"
                  required
                />
              </div>

            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                נושא הפנייה
              </label>

              <input
                type="text"
                value={formData.subject}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    subject: e.target.value
                  })
                }
                placeholder="במה אפשר לעזור?"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#D97706] focus:ring-2 focus:ring-orange-100"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                הודעה
              </label>

              <textarea
                value={formData.message}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    message: e.target.value
                  })
                }
                placeholder="כתוב כאן את הפנייה שלך..."
                rows={7}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#D97706] focus:ring-2 focus:ring-orange-100 resize-y"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                {success}
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={sending}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-8 py-3.5 font-bold transition shadow-sm"
              >
                {sending ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    שולח...
                  </>
                ) : (
                  <>
                    📩 שליחת פנייה
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-6">
              הפרטים שתמסור בטופס ישמשו לצורך מענה לפנייה שלך.
            </p>

          </form>
        </div>
      </div>
    </div>
  )
}




function TermsPage({ isModal = false, onClose }) {
  return (
    <div dir="rtl" className={isModal ? "fixed inset-0 z-[120] bg-slate-950/60 flex items-center justify-center p-0 sm:p-4" : "min-h-screen bg-slate-50 text-slate-900"} onClick={isModal ? onClose : undefined}>
      <div className={isModal ? "w-full max-w-4xl h-full sm:h-auto sm:max-h-[92vh] overflow-y-auto bg-white shadow-2xl" : "max-w-4xl mx-auto px-4 py-10 md:py-16"} onClick={isModal ? (e) => e.stopPropagation() : undefined}>

        {!isModal && (<div className="mb-6"><Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition">חזרה ללוח המודעות</Link></div>)}

        <div className={isModal ? "bg-white overflow-hidden" : "bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"}>

          <div className={isModal ? "relative px-5 sm:px-8 py-5 border-b border-slate-200 bg-white text-slate-900" : "bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-10 md:px-10 text-white"}>
{isModal && (
  <button
    type="button"
    onClick={onClose}
    className="absolute left-4 top-4 z-10 w-10 h-10 text-slate-600 hover:text-slate-950 text-3xl leading-none transition"
    aria-label="סגור"
  >
    ×
  </button>
)}
            <div className="text-4xl mb-4">
              📋
            </div>

            <h1 className={isModal ? "text-2xl sm:text-3xl font-extrabold mb-3" : "text-3xl md:text-4xl font-extrabold mb-3"}>
              תנאי שימוש
            </h1>

            <p className={isModal ? "text-slate-600 text-sm md:text-base" : "text-emerald-50 text-sm md:text-base"}>
              תנאי השימוש באתר כסף כיס
            </p>
          </div>

          <div className="p-6 md:p-10 space-y-8 text-slate-700 leading-8">

            <div>
              <p className="text-sm text-slate-400 mb-6">
                עודכן לאחרונה: ספטמבר 2026
              </p>

              <p>
                ברוכים הבאים לאתר <strong>כסף כיס</strong> (להלן:
                "האתר"). האתר נועד לשמש לוח מקוון המאפשר למשתמשים
                לפרסם, למצוא וליצור קשר בנוגע לעבודות, שירותים ומשימות שונות.
              </p>

              <p className="mt-4">
                השימוש באתר, לרבות גלישה בו, יצירת חשבון, פרסום מודעה,
                שליחת הודעה או יצירת קשר עם משתמש אחר, מהווה הסכמה לתנאי
                שימוש אלה.
              </p>
            </div>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                1. הגדרות
              </h2>

              <p>
                <strong>"האתר"</strong> – אתר כסף כיס וכל השירותים המקוונים
                המופעלים במסגרתו.
              </p>

              <p className="mt-2">
                <strong>"משתמש"</strong> – כל אדם הגולש באתר או עושה בו שימוש.
              </p>

              <p className="mt-2">
                <strong>"מודעה"</strong> – כל פרסום, הצעה, בקשה או תוכן
                שמועלה לאתר על ידי משתמש.
              </p>

              <p className="mt-2">
                <strong>"שירות"</strong> – מערכת, כלי או אפשרות המוצעים
                באמצעות האתר, לרבות פרסום מודעות, חיפוש מודעות, יצירת קשר
                והודעות בין משתמשים.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                2. השימוש באתר
              </h2>

              <p>האתר מיועד לשימוש חוקי בלבד.</p>

              <p className="mt-3">
                המשתמש מתחייב שלא להשתמש באתר לצורך:
              </p>

              <ul className="list-disc pr-6 mt-2 space-y-1">
                <li>פעילות בלתי חוקית.</li>
                <li>הונאה, התחזות או הטעיה.</li>
                <li>פרסום מידע כוזב ביודעין.</li>
                <li>פגיעה, איום או הטרדה של משתמשים אחרים.</li>
                <li>הפצת תוכן פוגעני, בלתי חוקי או מפר זכויות.</li>
                <li>איסוף אוטומטי או שיטתי של מידע ממשתמשים ללא הרשאה.</li>
                <li>ניסיון לפגוע בפעילות האתר, במערכותיו או באבטחתו.</li>
                <li>שימוש באתר לצורך שליחת הודעות ספאם או פרסום בלתי רצוי.</li>
              </ul>

              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
                <h3 className="text-lg font-extrabold text-red-800 mb-3">
                  תוכן מיני ותוכן אסור
                </h3>

                <p className="text-red-900">
                  אין לפרסם באתר, להעלות אליו או להעביר באמצעותו תוכן בעל
                  אופי מיני או פורנוגרפי.
                </p>

                <p className="mt-3 text-red-900">
                  האיסור כולל, בין היתר:
                </p>

                <ul className="list-disc pr-6 mt-2 space-y-1 text-red-900">
                  <li>הצעה או פרסום של שירותי מין.</li>
                  <li>
                    הצעה או פרסום של מפגשים בעלי אופי מיני בתשלום.
                  </li>
                  <li>תמונות עירום או תמונות בעלות אופי מיני בוטה.</li>
                  <li>סרטונים או הקלטות בעלי אופי מיני.</li>
                  <li>תוכן פורנוגרפי.</li>
                  <li>
                    פרסום תמונה, סרטון או הקלטה של אדם אחר ללא הסכמתו.
                  </li>
                  <li>
                    תוכן מיני הקשור לקטינים או המתאר קטינים.
                  </li>
                  <li>
                    הצעות, הודעות או פניות בעלות אופי מיני המפרות את החוק
                    או את זכויותיו של אדם אחר.
                  </li>
                </ul>

                <p className="mt-4 text-red-900">
                  מפעיל האתר רשאי להסיר ללא הודעה מוקדמת כל תוכן המפר
                  סעיף זה, וכן להגביל או להשעות את חשבון המשתמש שפרסם אותו.
                </p>

                <p className="mt-3 text-red-900">
                  במקרים שבהם הדבר נדרש לפי דין, ניתן יהיה להעביר מידע
                  לרשויות המוסמכות.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                3. חשבון משתמש
              </h2>

              <p>
                חלק מהשירותים באתר עשויים לדרוש התחברות באמצעות חשבון משתמש.
              </p>

              <p className="mt-3">
                המשתמש אחראי לשמירה על הגישה לחשבונו ועל הפעולות המתבצעות
                באמצעותו.
              </p>

              <p className="mt-3">
                אין להעביר לאחרים פרטי התחברות או לאפשר שימוש בלתי מורשה
                בחשבון.
              </p>

              <p className="mt-3">
                במקרה של חשד לשימוש בלתי מורשה בחשבון, מומלץ לפנות לאתר
                בהקדם.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                4. פרסום מודעות
              </h2>

              <p>
                המשתמש אחראי באופן מלא לתוכן המודעה שהוא מפרסם.
              </p>

              <p className="mt-3">
                בעת פרסום מודעה, המשתמש מתחייב כי:
              </p>

              <ul className="list-disc pr-6 mt-2 space-y-1">
                <li>המידע שמסר נכון ככל הידוע לו.</li>
                <li>המודעה אינה מטעה.</li>
                <li>התוכן אינו מפר את החוק.</li>
                <li>התוכן אינו מפר זכויות של אדם או גוף אחר.</li>
                <li>
                  אין לפרסם פרטים אישיים של אדם אחר ללא הרשאה מתאימה.
                </li>
                <li>
                  אין לפרסם תוכן פוגעני, מאיים או בלתי חוקי.
                </li>
              </ul>

              <p className="mt-3">
                האתר רשאי להסיר מודעה או להגביל את החשבון של משתמש במקרה
                של הפרת תנאים אלה, שימוש לרעה באתר או חשש להפרת החוק.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                5. אחריות על עסקאות והתקשרויות בין משתמשים
              </h2>

              <p>
                האתר משמש כפלטפורמה לפרסום וקישור בין משתמשים.
              </p>

              <p className="mt-3">
                האתר <strong>אינו צד להתקשרות</strong> בין משתמשים ואינו
                אחראי לעסקה, עבודה, שירות, תשלום או הסכמה שנוצרו בעקבות מודעה.
              </p>

              <p className="mt-3">
                כל התקשרות בין משתמשים נעשית באחריותם הבלעדית.
              </p>

              <p className="mt-3">
                המשתמשים אחראים בעצמם לבדוק את זהות הצד השני, את פרטי
                העבודה או השירות, את המחיר, את תנאי ההתקשרות ואת התאמתם
                לצורכיהם.
              </p>

              <p className="mt-3">
                האתר אינו מתחייב כי כל מודעה, משתמש, שירות או הצעה המופיעים
                באתר הם אמינים, זמינים, מתאימים או נטולי סיכון.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                6. תשלומים
              </h2>

              <p>
                האתר אינו מבצע, נכון למועד פרסום תנאים אלה, תשלומים או
                סליקה בין משתמשים עבור העסקאות המבוצעות בעקבות מודעות.
              </p>

              <p className="mt-3">
                כל תשלום בין משתמשים, אם יבוצע, הוא באחריות הצדדים
                המעורבים בלבד.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                7. תוכן שמועלה על ידי משתמשים
              </h2>

              <p>
                תוכן שמועלה לאתר על ידי משתמשים עשוי להיות גלוי למשתמשים
                אחרים בהתאם לאופן השימוש באתר.
              </p>

              <p className="mt-3">
                המשתמש אחראי לכך שיש לו את הזכויות וההרשאות הדרושות
                להעלאת התוכן.
              </p>

              <p className="mt-3">
                אין להעלות תמונות, טקסטים או חומרים השייכים לאחרים ללא
                הרשאה מתאימה.
              </p>

              <p className="mt-3">
                האתר רשאי להסיר תוכן אשר לדעתו מפר את תנאי השימוש, את
                החוק או את זכויותיהם של אחרים.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                8. הודעות ותקשורת בין משתמשים
              </h2>

              <p>
                האתר עשוי לאפשר למשתמשים לשלוח הודעות פרטיות זה לזה.
              </p>

              <p className="mt-3">
                אין להשתמש במערכת ההודעות לצורך הטרדה, איום, הונאה,
                ספאם או פעילות בלתי חוקית.
              </p>

              <p className="mt-3">
                המשתמש אחראי לתוכן ההודעות שהוא שולח.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                9. זמינות האתר
              </h2>

              <p>
                האתר מופעל במטרה לספק שירות זמין ותקין, אולם לא ניתן
                להבטיח זמינות רציפה או פעולה ללא תקלות.
              </p>

              <p className="mt-3">
                ייתכנו הפסקות זמניות עקב תחזוקה, תקלות טכניות, עדכונים,
                בעיות תשתית או גורמים שאינם בשליטת מפעיל האתר.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                10. קישורים ושירותים של צדדים שלישיים
              </h2>

              <p>
                האתר עשוי לעשות שימוש בשירותים חיצוניים או להפנות לשירותים
                ואתרים של צדדים שלישיים.
              </p>

              <p className="mt-3">
                השימוש בשירות חיצוני עשוי להיות כפוף לתנאים ולמדיניות
                הפרטיות של אותו גורם.
              </p>

              <p className="mt-3">
                האתר אינו אחראי לתוכן, לזמינות או להתנהלות של שירותים
                חיצוניים שאינם בשליטתו.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                11. זכויות באתר
              </h2>

              <p>
                האתר, לרבות העיצוב, הקוד, המבנה, הלוגו, השם, הגרפיקה
                ורכיבים מקוריים אחרים, עשוי להיות מוגן בזכויות לפי כל דין.
              </p>

              <p className="mt-3">
                אין להעתיק, לשכפל, להפיץ, למכור או לעשות שימוש מסחרי
                בתוכן או ברכיבים השייכים לאתר ללא הרשאה מתאימה.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                12. הגבלת אחריות
              </h2>

              <p>
                האתר מסופק כפי שהוא (AS IS), בכפוף להוראות כל דין.
              </p>

              <p className="mt-3">
                מפעיל האתר אינו מתחייב כי המידע המופיע במודעות יהיה מדויק,
                מלא או עדכני בכל עת.
              </p>

              <p className="mt-3">
                מפעיל האתר אינו אחראי לתוצאות של התקשרות, עבודה, שירות,
                עסקה או מפגש בין משתמשים.
              </p>

              <p className="mt-3">
                אין באמור בסעיף זה כדי לגרוע מאחריות שלא ניתן להגביל או
                לשלול על פי דין.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                13. פרטיות
              </h2>

              <p>
                השימוש במידע אישי במסגרת האתר נעשה בהתאם למדיניות הפרטיות
                של האתר.
              </p>

              <p className="mt-3">
                ניתן לעיין במדיניות הפרטיות בעמוד
                {' '}
                <Link
                  to="/privacy"
                  className="font-bold text-emerald-600 hover:text-emerald-700"
                >
                  מדיניות פרטיות
                </Link>
                {' '}
                באתר.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                14. שינויים באתר ובתנאים
              </h2>

              <p>
                מפעיל האתר רשאי לשנות, לעדכן, להוסיף או להסיר תכונות
                ושירותים באתר מעת לעת.
              </p>

              <p className="mt-3">
                כמו כן, ניתן לעדכן תנאי שימוש אלה מעת לעת בהתאם לשינויים
                באתר, בדין או באופן הפעלתו.
              </p>

              <p className="mt-3">
                תאריך העדכון האחרון יופיע בראש מסמך זה.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                15. דין וסמכות שיפוט
              </h2>

              <p>
                על השימוש באתר ועל תנאי שימוש אלה יחולו דיני מדינת ישראל.
              </p>

              <p className="mt-3">
                כל מחלוקת הנוגעת לשימוש באתר תהיה כפופה לסמכותם של בתי
                המשפט המוסמכים בישראל, בכפוף להוראות הדין.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                16. יצירת קשר
              </h2>

              <p>
                לשאלות, דיווח על תוכן בעייתי, פנייה בנושא האתר או בירור
                בנוגע לתנאי השימוש ניתן לפנות דרך עמוד
                {' '}
                <Link
                  to="/contact"
                  className="font-bold text-emerald-600 hover:text-emerald-700"
                >
                  צור קשר
                </Link>
                {' '}
                באתר.
              </p>
            </section>

            <div className="border-t border-slate-200 pt-6 mt-10">
              <p className="text-sm text-slate-400">
                כסף כיס – לוח עבודות, שירותים ופריטים מקומיים
              </p>

              <p className="text-xs text-slate-400 mt-1">
                תאריך עדכון: ספטמבר 2026
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}





function PrivacyPage({ isModal = false, onClose }) {
  return (
    <div dir="rtl" className={isModal ? "fixed inset-0 z-[120] bg-slate-950/60 flex items-center justify-center p-0 sm:p-4" : "min-h-screen bg-slate-50 text-slate-900"} onClick={isModal ? onClose : undefined}>
      <div className={isModal ? "w-full max-w-4xl h-full sm:h-auto sm:max-h-[92vh] overflow-y-auto bg-white shadow-2xl" : "max-w-4xl mx-auto px-4 py-10 md:py-16"} onClick={isModal ? (e) => e.stopPropagation() : undefined}>

        {!isModal && (<div className="mb-6"><Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition">חזרה ללוח המודעות</Link></div>)}

        <div className={isModal ? "bg-white overflow-hidden" : "bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"}>

          <div className={isModal ? "relative px-5 sm:px-8 py-5 border-b border-slate-200 bg-white text-slate-900" : "bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-10 md:px-10 text-white"}>
{isModal && (
  <button
    type="button"
    onClick={onClose}
    className="absolute left-4 top-4 z-10 w-10 h-10 text-slate-600 hover:text-slate-950 text-3xl leading-none transition"
    aria-label="סגור"
  >
    ×
  </button>
)}
            <div className="text-4xl mb-4">
              🔒
            </div>

            <h1 className={isModal ? "text-2xl sm:text-3xl font-extrabold mb-3" : "text-3xl md:text-4xl font-extrabold mb-3"}>
              מדיניות פרטיות
            </h1>

            <p className={isModal ? "text-slate-600 text-sm md:text-base" : "text-emerald-50 text-sm md:text-base"}>
              כיצד כסף כיס אוסף, משתמש ושומר מידע אישי
            </p>
          </div>

          <div className="p-6 md:p-10 space-y-8 text-slate-700 leading-8">

            <div>
              <p className="text-sm text-slate-400 mb-6">
                עודכן לאחרונה: ספטמבר 2026
              </p>

              <p>
                אתר <strong>כסף כיס</strong> מכבד את פרטיות המשתמשים שלו.
                מדיניות זו מסבירה איזה מידע עשוי להיאסף במסגרת השימוש באתר,
                כיצד נעשה בו שימוש, עם אילו ספקי שירות הוא עשוי להיות מעובד
                ומהן האפשרויות העומדות לרשות המשתמשים.
              </p>

              <p className="mt-4">
                מדיניות זו חלה על השימוש באתר ובשירותים המופעלים במסגרתו.
              </p>
            </div>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                1. איזה מידע עשוי להיאסף?
              </h2>

              <p>
                בהתאם לאופן השימוש באתר, עשוי להיאסף או להימסר מידע כגון:
              </p>

              <ul className="list-disc pr-6 mt-3 space-y-1">
                <li>שם או שם תצוגה של המשתמש.</li>
                <li>כתובת דואר אלקטרוני.</li>
                <li>מספר טלפון, כאשר המשתמש בוחר לפרסם אותו במודעה.</li>
                <li>תוכן מודעות שהמשתמש מפרסם.</li>
                <li>קטגוריה, מחיר, מיקום ותיאור של מודעה.</li>
                <li>תמונות שהמשתמש בוחר להעלות למודעה.</li>
                <li>הודעות הנשלחות באמצעות מערכת ההודעות באתר.</li>
                <li>פרטים שנמסרים באמצעות טופס "צור קשר".</li>
                <li>מידע טכני הנדרש להפעלת האתר, אבטחתו ושיפור השירות.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                2. התחברות באמצעות Google
              </h2>

              <p>
                האתר מאפשר התחברות באמצעות חשבון Google.
              </p>

              <p className="mt-3">
                כאשר משתמש בוחר להתחבר באמצעות Google, האתר עשוי לקבל מ-Google
                פרטי חשבון בסיסיים הנדרשים ליצירת וניהול חשבון המשתמש באתר,
                בהתאם להרשאות ולמידע ש-Google מאפשרת להעביר.
              </p>

              <p className="mt-3">
                השימוש של Google במידע כפוף למדיניות הפרטיות ולתנאי השימוש
                של Google.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                3. מידע שמופיע במודעות
              </h2>

              <p>
                כאשר משתמש מפרסם מודעה, הוא עשוי לבחור לפרסם מידע כגון שם,
                מספר טלפון, מיקום, מחיר, תיאור ותמונה.
              </p>

              <p className="mt-3">
                מידע שהמשתמש בוחר להציג במסגרת מודעה עשוי להיות גלוי למשתמשים
                אחרים באתר.
              </p>

              <p className="mt-3">
                לכן מומלץ שלא לפרסם במודעות מידע אישי שאינו נחוץ לצורך
                המודעה, כגון מספרי תעודות, סיסמאות, פרטי אשראי או מידע
                אישי רגיש אחר.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                4. מערכת ההודעות
              </h2>

              <p>
                האתר מאפשר למשתמשים לשלוח הודעות פרטיות למשתמשים אחרים
                בקשר למודעות.
              </p>

              <p className="mt-3">
                הודעות אלה עשויות להישמר במערכות האתר לצורך הפעלת שירות
                ההודעות, הצגת שיחות קודמות, סימון הודעות שנקראו ותפעול
                השירות.
              </p>

              <p className="mt-3">
                אין לשלוח באמצעות מערכת ההודעות מידע שאינו נדרש לצורך
                ההתקשרות או מידע רגיש שאינך מעוניין להעביר לצד השני.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                5. טופס "צור קשר"
              </h2>

              <p>
                כאשר משתמש שולח פנייה באמצעות טופס "צור קשר", המידע שהוא
                מוסר בטופס עשוי לכלול שם, כתובת דואר אלקטרוני, נושא ותוכן
                ההודעה.
              </p>

              <p className="mt-3">
                המידע משמש לצורך קבלת הפנייה, טיפול בה ומתן מענה למשתמש.
              </p>

              <p className="mt-3">
                הפנייה נשלחת לכתובת הדואר האלקטרוני של מפעיל האתר.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                6. מטרות השימוש במידע
              </h2>

              <p>
                המידע שנאסף או נמסר במסגרת השימוש באתר עשוי לשמש, בהתאם
                לנסיבות, למטרות הבאות:
              </p>

              <ul className="list-disc pr-6 mt-3 space-y-1">
                <li>יצירת וניהול חשבון משתמש.</li>
                <li>הפעלת שירותי האתר.</li>
                <li>פרסום והצגת מודעות.</li>
                <li>אפשרות ליצור קשר בין משתמשים.</li>
                <li>הפעלת מערכת ההודעות.</li>
                <li>מענה לפניות שירות ותמיכה.</li>
                <li>טיפול בתקלות ובבעיות טכניות.</li>
                <li>אבטחת האתר ומניעת שימוש לרעה.</li>
                <li>שיפור השירות והתפקוד של האתר.</li>
                <li>עמידה בדרישות הדין, כאשר הדבר נדרש.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                7. שירותים וספקים חיצוניים
              </h2>

              <p>
                לצורך הפעלת האתר עשויים להיות בשימוש ספקי שירות חיצוניים
                המספקים תשתיות טכנולוגיות, אחסון, אימות משתמשים, שירותי
                דואר אלקטרוני או שירותים טכניים אחרים.
              </p>

              <p className="mt-3">
                נכון למועד עדכון מדיניות זו, האתר משתמש בין היתר בשירותי
                <strong> Supabase </strong>
                לצורך תשתיות backend, מסד נתונים ואימות משתמשים, ובשירותי
                <strong> Resend </strong>
                לצורך שליחת הודעות דואר אלקטרוני מטופס "צור קשר".
              </p>

              <p className="mt-3">
                ספקים אלה עשויים לעבד מידע בהתאם לשירות שהם מספקים ולתנאים
                ולמדיניות הפרטיות החלים עליהם.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                8. שמירת מידע
              </h2>

              <p>
                מידע עשוי להישמר למשך התקופה הנדרשת לצורך המטרות שלשמן נאסף,
                לצורך הפעלת השירות, שמירה על אבטחתו, טיפול במחלוקות או
                בהתאם לדרישות הדין.
              </p>

              <p className="mt-3">
                כאשר מידע אינו נדרש עוד למטרות אלה, ניתן למחוק אותו או
                להפוך אותו למידע שאינו מאפשר זיהוי, בכפוף למגבלות טכניות
                ולדרישות הדין.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                9. אבטחת מידע
              </h2>

              <p>
                אנו נוקטים אמצעים סבירים ומתאימים במטרה להגן על המידע
                שבמערכות האתר מפני גישה בלתי מורשית, שימוש לרעה, שינוי,
                אובדן או חשיפה.
              </p>

              <p className="mt-3">
                עם זאת, אין מערכת מקוונת שניתן להבטיח שתהיה חסינה לחלוטין
                מפני כל סיכון אבטחה.
              </p>

              <p className="mt-3">
                במקרה של אירוע אבטחה המחייב פעולה או דיווח בהתאם לדין,
                יינקטו הצעדים הנדרשים לפי הוראות הדין.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                10. מסירת מידע לצדדים שלישיים
              </h2>

              <p>
                האתר אינו מוכר מידע אישי של משתמשים לצדדים שלישיים לצורך
                מכירת מאגרי מידע.
              </p>

              <p className="mt-3">
                מידע עשוי להיות מועבר או להיות נגיש לספקי שירות הנדרשים
                להפעלת האתר, כמפורט במדיניות זו.
              </p>

              <p className="mt-3">
                מידע עשוי להימסר גם כאשר הדבר נדרש או מותר על פי דין,
                לרבות בעקבות דרישה של רשות מוסמכת.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                11. מידע ציבורי
              </h2>

              <p>
                מידע שמשתמש בוחר לפרסם במודעה, לרבות פרטי התקשרות, עשוי
                להיות מידע גלוי למשתמשים אחרים באתר.
              </p>

              <p className="mt-3">
                המשתמש אחראי לבחירת המידע שהוא מפרסם במסגרת מודעה.
              </p>

              <p className="mt-3">
                לאחר פרסום מידע בפומבי, ייתכן שמשתמשים אחרים יוכלו להעתיק,
                לשמור או לעשות בו שימוש בהתאם לנסיבות. לכן מומלץ להימנע
                מפרסום מידע אישי שאינו נדרש לצורך המודעה.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                12. עוגיות וטכנולוגיות דומות
              </h2>

              <p>
                האתר עשוי להשתמש בעוגיות (Cookies), אחסון מקומי או
                טכנולוגיות דומות הנדרשות להפעלת האתר, לשמירת העדפות,
                לניהול התחברות ולשיפור חוויית השימוש.
              </p>

              <p className="mt-3">
                ניתן לשנות הגדרות מסוימות בדפדפן בנוגע לעוגיות, אולם
                חסימתן עשויה להשפיע על חלק מהפונקציות באתר.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                13. זכויות המשתמש
              </h2>

              <p>
                בהתאם להוראות הדין, עשויות לעמוד לאדם זכויות ביחס למידע
                אישי הנוגע אליו, לרבות זכויות עיון ותיקון, והכול בכפוף
                לתנאים, לסייגים ולחריגים הקבועים בדין.
              </p>

              <p className="mt-3">
                בקשות הנוגעות למידע אישי ניתן להפנות באמצעות עמוד
                <Link
                  to="/contact"
                  className="font-bold text-emerald-600 hover:text-emerald-700 mx-1"
                >
                  צור קשר
                </Link>
                באתר.
              </p>

              <p className="mt-3">
                כדי שנוכל לטפל בבקשה, ייתכן שנבקש פרטים סבירים הדרושים
                לצורך זיהוי הפונה ובדיקת הבקשה.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                14. מחיקת חשבון ומידע
              </h2>

              <p>
                משתמש המעוניין למחוק את חשבונו או לבקש את מחיקת מידע
                אישי הנוגע אליו יכול לפנות באמצעות עמוד "צור קשר".
              </p>

              <p className="mt-3">
                בקשת מחיקה תיבחן בהתאם להוראות הדין, לצרכים התפעוליים של
                האתר ולחובות שמירת מידע החלות, ככל שישנן.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                15. מידע של קטינים
              </h2>

              <p>
                האתר אינו מיועד לאיסוף מכוון של מידע אישי מילדים או קטינים
                ללא הסכמה או אישור הנדרשים לפי דין.
              </p>

              <p className="mt-3">
                אם נודע לנו כי נאסף מידע אישי של קטין בניגוד לדין, ניתן
                לפנות אלינו באמצעות עמוד "צור קשר".
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                16. עדכונים למדיניות הפרטיות
              </h2>

              <p>
                אנו עשויים לעדכן מדיניות זו מעת לעת, למשל בעקבות שינוי
                בשירותי האתר, בטכנולוגיה, באופן השימוש במידע או בדרישות
                הדין.
              </p>

              <p className="mt-3">
                תאריך העדכון האחרון יופיע בראש מדיניות זו.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                17. יצירת קשר בנושא פרטיות
              </h2>

              <p>
                לשאלות, בקשות או פניות הנוגעות לפרטיות ולמידע אישי ניתן
                לפנות באמצעות עמוד
                <Link
                  to="/contact"
                  className="font-bold text-emerald-600 hover:text-emerald-700 mx-1"
                >
                  צור קשר
                </Link>
                באתר.
              </p>
            </section>

            <div className="border-t border-slate-200 pt-6 mt-10">
              <p className="text-sm text-slate-400">
                כסף כיס – לוח עבודות, שירותים ופריטים מקומיים
              </p>

              <p className="text-xs text-slate-400 mt-1">
                תאריך עדכון: ספטמבר 2026
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}



function WhyKesefKisPageModal({ onClose }) {
  return (

  <div
    className="fixed inset-0 z-[110] bg-slate-950/60 flex items-center justify-center p-0 sm:p-4"
    onClick={onClose}
  >
    <div
      className="w-full max-w-3xl h-full sm:h-auto sm:max-h-[92vh] overflow-hidden bg-white shadow-2xl flex flex-col"
      onClick={(e) => e.stopPropagation()}
      dir="rtl"
    >
      <div className="px-5 sm:px-8 py-5 border-b border-slate-200 shrink-0 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            למה כסף כיס?
          </h2>
          <p className="mt-2 text-base sm:text-lg text-slate-600 leading-7">
            קבוצות הן מקום לדבר. כסף כיס הוא מקום למצוא.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 shrink-0 text-slate-600 hover:text-slate-950 text-3xl leading-none transition"
          aria-label="סגור"
        >
          ×
        </button>
      </div>

      <div className="px-5 sm:px-8 overflow-y-auto">
        <section className="py-5 border-b border-slate-200">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">💬</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                למה לא פשוט לפרסם בקבוצה?
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                בקבוצות וואטסאפ ופייסבוק מפרסמים הרבה דברים יחד. מודעה יכולה להיעלם במהירות בין הודעות, דיונים ועדכונים. בכסף כיס המודעות מרוכזות בלוח אחד, כך שקל יותר למצוא את מה שמחפשים.
              </p>
            </div>
          </div>
        </section>

        <section className="py-5 border-b border-slate-200">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">📍</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                מתחילים מהסביבה הקרובה
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                לפעמים לא צריך לחפש רחוק. אפשר למצוא עבודה קטנה, שירות או פריט באזור שלך, ולגלות הזדמנויות שנמצאות ממש בסביבה.
              </p>
            </div>
          </div>
        </section>

        <section className="py-5 border-b border-slate-200">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">🛠️</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                עבודות קטנות ושירותים
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                בייביסיטר, תיקונים, ניקיון, טיול עם כלבים, שיעורים פרטיים ועבודות מזדמנות — אפשר לפרסם מה מציעים או למצוא מישהו שצריך את העזרה שלך.
              </p>
            </div>
          </div>
        </section>

        <section className="py-5 border-b border-slate-200">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">📦</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                גם פריטים וברטר
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                אפשר להציע פריטים למכירה, למסירה או להחלפה, וגם להציע שירות או פריט בתמורה למשהו אחר — עם תשלום, ברטר או שילוב ביניהם.
              </p>
            </div>
          </div>
        </section>

        <section className="py-5 border-b border-slate-200">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">🔎</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                לוח מסודר שקל לחפש בו
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                אפשר לעיין במודעות, לחפש לפי מילות מפתח וקטגוריות ולבדוק מה מתאים. במקום לגלול שוב ושוב בהודעות, התוכן מאורגן במקום אחד.
              </p>
            </div>
          </div>
        </section>

        <section className="py-5 border-b border-slate-200">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">🤝</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                פשוט, מקומי וללא מתווכים
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                כסף כיס נועד לעזור לאנשים באזור למצוא זה את זה. מפרסמים מודעה, פונים למפרסם ומתאמים ישירות — בלי צורך במתווך מטעם האתר.
              </p>
            </div>
          </div>
        </section>

        <section className="py-5">
          <div className="flex items-start gap-4">
            <span className="text-2xl shrink-0">🌱</span>
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                ככל שהקהילה גדלה, יש יותר מה למצוא
              </h3>
              <p className="mt-2 text-base sm:text-lg text-slate-700 leading-8">
                ככל שיותר אנשים באזור מפרסמים ומשתמשים בלוח, גדל הסיכוי למצוא בדיוק את השירות, העבודה או הפריט שמחפשים. גם מודעה קטנה יכולה לחבר בין שני אנשים ולתת מענה לצורך אמיתי.
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="px-5 sm:px-8 py-4 border-t border-slate-200 shrink-0 flex justify-start">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 text-base font-bold text-slate-900 hover:bg-slate-100 transition"
        >
          סגירה
        </button>
      </div>
    </div>
  </div>
  )
}
function WhyKesefKisPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 py-10 md:py-16">

        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition"
          >
            ← חזרה ללוח המודעות
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

          {/* כותרת */}
          <div className="px-6 py-8 md:px-10 md:py-10 bg-gradient-to-l from-emerald-50 to-white border-b border-slate-100">
            <div className="text-4xl mb-4">💡</div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">
              למה כסף כיס?
            </h1>

            <p className="mt-4 text-lg md:text-xl text-slate-600 leading-relaxed">
              כי קבוצת וואטסאפ או פייסבוק היא מקום לדבר.
              <br />
              כסף כיס הוא מקום למצוא.
            </p>
          </div>

          <div className="px-6 py-8 md:px-10 md:py-10 space-y-10">

            {/* הפתיחה */}
            <section>
              <h2 className="text-2xl font-extrabold text-slate-900 mb-4">
                אז למה צריך עוד אתר?
              </h2>

              <p className="text-slate-600 leading-8">
                היום רובנו נמצאים בקבוצות וואטסאפ ופייסבוק.
                שם אנשים מפרסמים עבודות, מציעים שירותים, מוסרים דברים,
                מוכרים חפצים ומבקשים עזרה.
              </p>

              <p className="mt-4 text-slate-600 leading-8">
                אבל קבוצות נועדו בעיקר לשיחה. הודעה חדשה דוחפת הודעה ישנה,
                ומה שהיה רלוונטי אתמול יכול להיעלם בתוך מאות הודעות.
              </p>

              <p className="mt-4 font-bold text-slate-800 leading-8">
                כסף כיס נבנה למטרה אחרת: להפוך את כל הדברים האלה ללוח מקומי,
                מסודר ונוח לחיפוש.
              </p>
            </section>

            {/* השוואה */}
            <section>
              <h2 className="text-2xl font-extrabold text-slate-900 mb-5">
                קבוצות מדברות. כסף כיס מסדר.
              </h2>

              <div className="grid md:grid-cols-2 gap-5">

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-2xl mb-3">💬</div>

                  <h3 className="font-extrabold text-lg mb-3">
                    בקבוצות
                  </h3>

                  <ul className="space-y-3 text-sm text-slate-600 leading-6">
                    <li>• פוסט חדש דוחף פוסטים ישנים למטה.</li>
                    <li>• צריך להיות חבר בקבוצה כדי לראות את הפרסום.</li>
                    <li>• קשה למצוא משהו שפורסם לפני כמה ימים.</li>
                    <li>• קבוצות שונות עוסקות בנושאים שונים.</li>
                    <li>• מי שלא ראה את הפוסט בזמן עלול לפספס אותו.</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <div className="text-2xl mb-3">📋</div>

                  <h3 className="font-extrabold text-lg mb-3">
                    בכסף כיס
                  </h3>

                  <ul className="space-y-3 text-sm text-slate-700 leading-6">
                    <li>• המודעות נשארות מסודרות בלוח.</li>
                    <li>• אפשר לחפש לפי מה שמעניין אותך.</li>
                    <li>• אפשר לסנן לפי קטגוריה וסוג מודעה.</li>
                    <li>• אפשר להתמקד במה שנמצא באזור שלך.</li>
                    <li>• המודעה מחכה למי שבאמת מחפש אותה.</li>
                  </ul>
                </div>

              </div>
            </section>

            {/* מקומי */}
            <section>
              <div className="rounded-3xl bg-slate-950 text-white p-6 md:p-8">
                <div className="text-3xl mb-4">📍</div>

                <h2 className="text-2xl font-extrabold mb-4">
                  הדבר הכי חשוב: מקומי
                </h2>

                <p className="text-slate-300 leading-8">
                  כסף כיס נועד לחבר בין אנשים שנמצאים קרוב אחד לשני.
                  במקום לחפש בתוך קבוצות כלליות, אפשר להגיע למודעות
                  של עבודות, שירותים ופריטים באזור שלך.
                </p>

                <p className="mt-4 text-white font-bold leading-8">
                  כי כשאתה צריך מישהו שירכיב מדף, יעזור בהובלה קטנה,
                  יוציא כלב לטיול, יבצע תיקון קטן או כשיש לך חפץ למסירה —
                  הרבה פעמים מה שחשוב הוא לא רק מה מציעים, אלא איפה זה נמצא.
                </p>
              </div>
            </section>

            {/* מה אפשר למצוא */}
            <section>
              <h2 className="text-2xl font-extrabold text-slate-900 mb-5">
                מה אפשר למצוא בכסף כיס?
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">

                <div className="p-5 rounded-2xl border border-slate-200">
                  <div className="text-2xl mb-2">🛠️</div>
                  <h3 className="font-extrabold mb-2">עבודות קטנות</h3>
                  <p className="text-sm text-slate-500 leading-6">
                    עבודות מזדמנות שאנשים צריכים לבצע או מחפשים לבצע.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-200">
                  <div className="text-2xl mb-2">🤝</div>
                  <h3 className="font-extrabold mb-2">שירותים ועזרה</h3>
                  <p className="text-sm text-slate-500 leading-6">
                    שירותים מקומיים ועזרה בין אנשים מהאזור.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-200">
                  <div className="text-2xl mb-2">📦</div>
                  <h3 className="font-extrabold mb-2">חפצים</h3>
                  <p className="text-sm text-slate-500 leading-6">
                    חפצים למסירה, למכירה במחיר נמוך או להחלפה.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-200">
                  <div className="text-2xl mb-2">🔄</div>
                  <h3 className="font-extrabold mb-2">ברטר</h3>
                  <p className="text-sm text-slate-500 leading-6">
                    החלפת שירותים, חפצים או שילוב של תשלום וברטר.
                  </p>
                </div>

              </div>
            </section>

            {/* למה לפרסם */}
            <section>
              <h2 className="text-2xl font-extrabold text-slate-900 mb-4">
                ומה יוצא מזה למי שמפרסם?
              </h2>

              <p className="text-slate-600 leading-8">
                במקום לפרסם את אותו הדבר שוב ושוב בקבוצות שונות,
                אפשר ליצור מודעה במקום שמי שמחפש את השירות, העבודה
                או הפריט יכול להגיע אליו.
              </p>

              <p className="mt-4 text-slate-600 leading-8">
                ככל שיותר אנשים באזור משתמשים בלוח, כך גדל הסיכוי
                שמי שמציע משהו יפגוש בדיוק את האדם שמחפש אותו.
              </p>
            </section>

            {/* סיכום */}
            <section className="border-t border-slate-200 pt-8">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-4">
                אז כסף כיס מחליף את הקבוצות?
              </h2>

              <p className="text-slate-600 leading-8">
                לא. וגם לא צריך.
              </p>

              <p className="mt-4 text-slate-600 leading-8">
                קבוצות וואטסאפ ופייסבוק מצוינות לשיחות, קהילה,
                המלצות ועדכונים. כסף כיס נועד להשלים אותן —
                כמקום שבו אפשר לפרסם ולמצוא עבודות, שירותים ופריטים
                בצורה מסודרת ומקומית.
              </p>

              <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-100 p-5">
                <p className="text-lg font-extrabold text-emerald-800 leading-8">
                  במקום לחפש בתוך שיחה — נכנסים ללוח ומחפשים
                  את מה שצריך.
                </p>
              </div>
            </section>

            {/* CTA */}
            <section className="text-center pt-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-sm hover:shadow-md transition"
              >
                כניסה ללוח המודעות
              </Link>
            </section>

          </div>
        </div>
      </div>
    </div>
  )
}




function AppRouterContent() {
  const location = useLocation()
  const navigate = useNavigate()
  const backgroundLocation = location.state?.backgroundLocation

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<App />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/why-kesef-kis" element={<WhyKesefKisPage />} />
        <Route path="/ניהול-פרסומים" element={<PromotionalPagesAdmin />} />
        <Route path="/פרסום/:slug" element={<PromotionalPage />} />
        <Route path="*" element={<App />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route
            path="/contact"
            element={<ContactPage isModal onClose={() => navigate(-1)} />}
          />
          <Route
            path="/terms"
            element={<TermsPage isModal onClose={() => navigate(-1)} />}
          />
          <Route
            path="/privacy"
            element={<PrivacyPage isModal onClose={() => navigate(-1)} />}
          />
          <Route
            path="/why-kesef-kis"
            element={<WhyKesefKisPageModal onClose={() => navigate(-1)} />}
          />
          <Route path="/פרסום/:slug" element={<PromotionalPage isModal onClose={() => navigate(-1)} />} />
        </Routes>
      )}
    </>
  )
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRouterContent />
    </BrowserRouter>
  )
}
