/*
 * Harvin AI blog. Written with the Harvin content-marketer skill (plain, one
 * idea per post, answer first, no named competitors, no unsourced numbers;
 * made-up examples are labelled in each post). The 16 posts carried over from
 * thyleads-project were retired on 29 Nov 2026; their URLs redirect in
 * next.config.ts.
 */

export type ContentBlock =
  | string
  | { type: 'subheading'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'image'; src: string; alt?: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'cta'; text: string; href?: string };

export interface BlogPost {
  slug: string;
  title: string;
  /** Shown under the title and used as the meta description (under 155 characters). */
  excerpt: string;
  category: string;
  author: { name: string; role: string; image: string; bio: string };
  date: string;
  readTime: string;
  image: string;
  cardImage?: string;
  hideHeroImage?: boolean;
  featured: boolean;
  content: {
    introduction: string | ContentBlock[];
    sections: { heading: string; content: string | ContentBlock[] }[];
  };
  /** Also rendered as the post's last section; emitted as FAQPage JSON-LD. */
  faq?: { q: string; a: string }[];
}

export const blogPosts: BlogPost[] = [
  {
    "slug": "good-fit-companies-missing-from-database-search",
    "title": "Why good-fit companies don't show up in your database search",
    "excerpt": "Good-fit companies hide under industry labels you'd never search. Three real coffee chains, and a ten-minute check for your own list.",
    "category": "Finding companies",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "4 min read",
    "image": "/blogs/covers/good-fit-companies-missing-from-database-search.webp",
    "featured": true,
    "content": {
      "introduction": [
        "Good-fit companies go missing from a database search for a simple reason. The search looks at the industry label on a company's record. That label often describes the company in a way you would never think to search. The company is in the database. Your filter walks straight past it."
      ],
      "sections": [
        {
          "heading": "Three coffee chains, three labels",
          "content": [
            "Take three coffee chains. Each one sells coffee from shops on busy streets.",
            {
              "type": "table",
              "head": [
                "Company",
                "Industry on its LinkedIn company page"
              ],
              "rows": [
                [
                  "Cafe Coffee Day",
                  "Retail"
                ],
                [
                  "Black Sheep Coffee",
                  "Food and Beverage Services"
                ],
                [
                  "Scooter's Coffee",
                  "Food & Beverages"
                ]
              ]
            },
            "These are the labels shown on each company's own page, checked in November 2026.",
            "None of the three is listed under Restaurants. Say you sell ordering software to café chains. Filter by Restaurants and you get none of them. Filter by Retail and you get one. Whichever label you pick, you miss at least two.",
            "Nobody made a mistake here. Each company chose a label that is true. A coffee chain is a retailer. It is also a food business. An industry field holds one label, and a business is more than one thing."
          ]
        },
        {
          "heading": "It isn't only coffee",
          "content": [
            "The same thing happens in every market. Here are two made-up examples of the kind we see often.",
            "A pharmacy chain runs its own fleet of delivery vans. It is listed under Healthcare. A company that sells routing software will never find it under Logistics.",
            "A design studio has staff in five countries. It is listed under Design Services. A company that sells payroll for global teams would want to meet it, and no filter points there.",
            "In both cases the label is correct. It just answers a different question from the one a seller is asking."
          ]
        },
        {
          "heading": "Why a label can't describe a business",
          "content": [
            "Ask a sales leader who their best customers are and you get a detailed answer. \"Chains with more than twenty shops. Opening new sites. Taking orders on an app.\"",
            "Now ask a database for those companies. The answer shrinks to a few filters: industry, size, revenue, location.",
            "The facts that decide whether a company will buy are business facts. How many shops does it run? Does it sell online? Does it take payments from abroad? A directory field rarely holds those.",
            "So the list matches the filter. It does not match the need."
          ]
        },
        {
          "heading": "What it costs you",
          "content": [
            "You can't see a company you never searched for. That is why this problem hides so well. The list looks full. The campaign goes out. Replies are thin, and the team blames the email.",
            "Teams using Harvin AI found that four in ten of their best-fit companies weren't in their database at all.",
            "Source: results reported by Harvin AI customers, 2025–2026."
          ]
        },
        {
          "heading": "How to check your own list in ten minutes",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Pick your five best customers.",
                "Look up each one in the database you use. Write down the industry label on its record.",
                "Count the different labels.",
                "Open the filter behind your last list. How many of those labels did it include?"
              ]
            },
            "Say your five best customers sit under three labels and your filter used one. You have found the gap. Every list built on that filter has the same hole."
          ]
        },
        {
          "heading": "What to do about it",
          "content": [
            "Start from the business, then choose filters. Three habits help.",
            "**Search by what the company does.** Use the words a company uses for itself: \"café chain\", \"coffee shops\", \"stores in 12 cities\". A search of company descriptions catches what an industry filter drops.",
            "**Search every label your customers carry.** If your best customers are filed under three labels, your next search needs all three.",
            "**Check the fact that decides fit.** For a chain, count the locations. For an online brand, look at monthly users. That takes research, company by company. It is slow, and it is where good lists come from.",
            "Harvin AI grew out of that slow work. Over four years at Thyleads, the team worked with nearly 80 B2B companies. Finding more companies was rarely the hard part. The hard part was turning what a client knew about a good customer into the actual companies to call."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI does that research for you. You describe your business once: what you sell, who bought, and who didn't. It finds companies by what they do, whatever label they carry. Then it shows why each one fits, in reasons you can check.",
            "Your best customer isn't missing. It's listed under the wrong industry.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**Is my database wrong?** Usually not. The record is accurate. One industry label can't say everything a company does, so a filter on that label leaves good companies out.",
            "**Why not add more industries to the filter?** It helps, and you should. But it also pulls in many companies that don't fit. You still need to check what each company does.",
            "**How do I know which labels my buyers sit under?** Look up your best customers and write the labels down. Start with five. The spread will tell you how much your filter misses."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "Is my database wrong?",
        "a": "Usually not. The record is accurate. One industry label can't say everything a company does, so a filter on that label leaves good companies out."
      },
      {
        "q": "Why not add more industries to the filter?",
        "a": "It helps, and you should. But it also pulls in many companies that don't fit. You still need to check what each company does."
      },
      {
        "q": "How do I know which labels my buyers sit under?",
        "a": "Look up your best customers and write the labels down. Start with five. The spread will tell you how much your filter misses."
      }
    ]
  },
  {
    "slug": "find-the-buyer-when-a-job-title-search-fails",
    "title": "How to find the buyer when a job-title search fails",
    "excerpt": "The person who decides rarely has the title you typed. Search by what the role does, check seniority, and test your list in ten minutes.",
    "category": "Finding the buyer",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "4 min read",
    "image": "/blogs/covers/find-the-buyer-when-a-job-title-search-fails.webp",
    "featured": false,
    "content": {
      "introduction": [
        "A job-title search fails because titles describe a company's org chart, not who owns your problem. The person who decides might be called \"Director of Store Experience\" when you searched \"Head of Operations\". Search by what the role does, check two or three title variants, and confirm the owner before you write to anyone."
      ],
      "sections": [
        {
          "heading": "Why the obvious title comes back empty",
          "content": [
            "Every company names jobs its own way. A title is chosen by the person who wrote the job post, not by a standard. Two firms with the same problem can give its owner two titles that share no words at all.",
            "Say you sell software that plans staff shifts. You search \"Head of Operations\" at a chain of 60 gyms. You find one person. Their profile says they run finance and property. The person who builds the weekly rota sits two rows down, listed as \"Workforce Planning Lead\". Your search never saw them, because no word in their title matched yours.",
            "This is a made-up example, but the pattern is common. The keyword matched a title. It did not match the job."
          ]
        },
        {
          "heading": "The three ways a title search goes wrong",
          "content": [
            "**The title is too broad.** \"Operations\" covers trucks, stores, finance and IT. A search for it returns people who will never buy from you.",
            "**The title is too local.** Some companies use house words: \"Experience\", \"Excellence\", \"Enablement\". A search for the standard word misses them.",
            "**The title is one company up.** At a brand owned by a group, the person who decides may be listed under the group. The brand's own page shows nobody with your title.",
            "Each of these looks the same in your list: a company with no contact, or a contact who doesn't reply."
          ]
        },
        {
          "heading": "How to search by what the role does",
          "content": [
            "Start from the work, not the word. Write down what your buyer does on a normal Tuesday. For the shift-planning seller, that might be \"builds the staff rota, approves overtime, handles store hours\".",
            "Then turn each task into the words people use in titles:",
            {
              "type": "table",
              "head": [
                "What the buyer does",
                "Words to search"
              ],
              "rows": [
                [
                  "Builds the staff rota",
                  "workforce, scheduling, rota, staffing"
                ],
                [
                  "Runs the stores day to day",
                  "store operations, retail operations, field"
                ],
                [
                  "Owns the cost of labour",
                  "labour, people operations, workforce planning"
                ]
              ]
            },
            "Search those words, not only the standard title. Read each result's title and summary. Keep the people whose work matches your list of tasks."
          ]
        },
        {
          "heading": "Check seniority before you write",
          "content": [
            "A title can match the work and still be the wrong level. \"Scheduling Coordinator\" does the work every day. They rarely sign a contract.",
            "Look for the person one or two levels up from the work. Signs to look for:",
            {
              "type": "list",
              "items": [
                "They have people reporting to them.",
                "Their summary mentions a budget, a region or a number of sites.",
                "Their title includes Head, Director, VP or Lead, with a word from your task list."
              ]
            },
            "If two people fit, contact the more senior one first. Ask them who owns the decision. A short question is easier to answer than a pitch to the wrong person."
          ]
        },
        {
          "heading": "A ten-minute check on your own list",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Pick ten companies from your last list that had no reply.",
                "For each one, open the company's people page and read every title in the team you sell to.",
                "Mark the person who actually does the work your product helps with.",
                "Compare their title with the one you searched."
              ]
            },
            "If more than a few don't match, your title search is the problem, not your email. Write their real titles down. That list is the start of a better search."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI reads titles by meaning. You tell it the roles you sell to, in your priority order, with the work each one does. It finds the person whose job matches that work, even when the title shares no word with your search. It also looks one company up, at the parent group, when the brand's page has nobody.",
            "You get the person who decides, why they match, and their work email and phone. You pay only when it finds one.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**Why not just search more job titles?** You should add variants. But every extra title pulls in people who don't fit. You still need to read what each person does.",
            "**Should I contact several people at one company?** Start with the most senior person who owns the work. If they are not the owner, they usually know who is.",
            "**How senior is too senior?** If the person runs the whole company and your deal is small, go one level down. Write to the person who would use the budget, not only approve it."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "Why not just search more job titles?",
        "a": "You should add variants. But every extra title pulls in people who don't fit. You still need to read what each person does."
      },
      {
        "q": "Should I contact several people at one company?",
        "a": "Start with the most senior person who owns the work. If they are not the owner, they usually know who is."
      },
      {
        "q": "How senior is too senior?",
        "a": "If the person runs the whole company and your deal is small, go one level down. Write to the person who would use the budget, not only approve it."
      }
    ]
  },
  {
    "slug": "find-the-buyer-at-the-parent-group",
    "title": "The buyer isn't on the brand's page. Check the parent group",
    "excerpt": "When a brand's page shows nobody who can buy, the person who decides is often listed under the group that owns it. Here is how to find them.",
    "category": "Finding the buyer",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "4 min read",
    "image": "/blogs/covers/find-the-buyer-at-the-parent-group.webp",
    "featured": false,
    "content": {
      "introduction": [
        "If a brand's company page shows nobody who could buy from you, look at the group that owns it. Many brands share leaders, budgets and teams with a parent company. The person who decides is real. They are listed under the group's name, so a search on the brand never finds them."
      ],
      "sections": [
        {
          "heading": "What \"one company up\" looks like",
          "content": [
            "Take a made-up example. Marlowe Kids is an online children's clothing brand. About 900,000 people use its app each month. You sell a tool that sends app users reminders and offers, so Marlowe looks like a perfect fit.",
            "You open Marlowe's company page. It lists eleven people: designers, a few support staff, a social media manager. Nobody runs digital or ecommerce.",
            "Marlowe belongs to Ashcombe Retail Group, which owns four clothing brands. Ashcombe's page lists a Head of Digital who runs the apps and websites for all four. That is your buyer. They have never had Marlowe in their title."
          ]
        },
        {
          "heading": "Why it happens",
          "content": [
            "Groups share expensive teams. One digital team, one finance team and one buying team can serve several brands. Each brand keeps its own name for customers. The people behind it work for the group.",
            "A database files each person under the employer on their profile. If that employer is the group, the brand's record stays empty. Your search follows the brand, so it finds a company with no one to call.",
            "This is common in a few kinds of business:",
            {
              "type": "list",
              "items": [
                "Retail and clothing groups with several brands",
                "Restaurant and café groups running more than one chain",
                "Hotel groups with separate brands for each price level",
                "Consumer goods companies that bought smaller brands"
              ]
            }
          ]
        },
        {
          "heading": "How to find the parent",
          "content": [
            "You can usually find the owner in a few minutes:",
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Read the footer of the brand's website. Look for \"a part of\", \"owned by\" or a copyright line with another company's name.",
                "Open the brand's About page and its press page. Acquisitions and group launches are often announced there.",
                "Search the brand name with \"acquired\" or \"group\".",
                "Check the brand's company page for a \"parent company\" or \"affiliated\" link."
              ]
            },
            "Write the parent's name next to the brand in your list. You will need it again."
          ]
        },
        {
          "heading": "How to find the person at the parent",
          "content": [
            "Search the parent group for the work your buyer does, not the brand's name. For the reminder tool above, that means digital, ecommerce, app, customer retention or loyalty.",
            "Then check the person covers the brand you want. Signs that they do:",
            {
              "type": "list",
              "items": [
                "The summary lists the brand, or says \"all brands\".",
                "Recent posts mention the brand's launches or app.",
                "The title includes \"Group\", \"Brands\" or \"Portfolio\"."
              ]
            },
            "If the group is large, there may be one leader per brand and one above them all. Start with the brand-level person. Copy the group-level one only if your deal needs their sign-off."
          ]
        },
        {
          "heading": "A ten-minute check on your own list",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Take the companies in your last list that had no contact found.",
                "For each, spend one minute on the website footer and About page. Is there a parent?",
                "Count how many have one."
              ]
            },
            "If several do, your list has a gap that no amount of title searching will close. Add the parent's name to each row and search the parent for your buyer."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI looks past the brand's own page. When a brand has no one who matches the roles you sell to, it checks the group behind it and finds the person who runs that work there. It shows you why that person matches and finds their work email and phone.",
            "You pay only when it finds a contact.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**Should I mention the brand or the group in my email?** Lead with the brand. The person runs it day to day and will see you've done the work. Mention the group only if your offer covers several brands.",
            "**What if the group and the brand both list someone?** Write to the brand-level person first. They feel the problem most. The group-level person often joins later to sign.",
            "**Does this only apply to big companies?** No. Small groups with two or three brands do the same thing, and they are easier to miss.",
            "Marlowe Kids and Ashcombe Retail Group are made-up examples."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "Should I mention the brand or the group in my email?",
        "a": "Lead with the brand. The person runs it day to day and will see you've done the work. Mention the group only if your offer covers several brands."
      },
      {
        "q": "What if the group and the brand both list someone?",
        "a": "Write to the brand-level person first. They feel the problem most. The group-level person often joins later to sign."
      },
      {
        "q": "Does this only apply to big companies?",
        "a": "No. Small groups with two or three brands do the same thing, and they are easier to miss."
      }
    ]
  },
  {
    "slug": "headcount-filters-miss-india-buyers",
    "title": "Why headcount filters miss your best India buyers",
    "excerpt": "Location filters follow the head office, not the team. How to find global companies with large teams in Pune, Hyderabad or Bengaluru.",
    "category": "Finding companies",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "3 min read",
    "image": "/blogs/covers/headcount-filters-miss-india-buyers.webp",
    "featured": false,
    "content": {
      "introduction": [
        "Headcount and location filters look at where a company is registered, not where its people work. A firm with a head office in Texas can run a team of a thousand engineers in Pune. Search \"India, 500+ employees\" and it never appears, because your database files it under the United States."
      ],
      "sections": [
        {
          "heading": "Two companies, one search",
          "content": [
            "Here is a made-up example. You sell testing software to engineering teams, and your best customers are teams of 300 or more in India.",
            "You filter for companies located in India with 500 to 5,000 employees. Two companies you'd want are nowhere in the results.",
            {
              "type": "table",
              "head": [
                "Company",
                "Where the database puts it",
                "Where the team you sell to works"
              ],
              "rows": [
                [
                  "Calloway Freight Systems",
                  "Dallas, United States",
                  "1,100 engineers in Pune"
                ],
                [
                  "Ostrander Health",
                  "London, United Kingdom",
                  "700 people in Hyderabad"
                ]
              ]
            },
            "Both are in your database. Both are listed correctly. The filter asked about the head office, and the head office is abroad."
          ]
        },
        {
          "heading": "What a headcount filter really counts",
          "content": [
            "A headcount filter usually counts everyone on the company's record, in every country. It doesn't tell you where they sit.",
            "So two problems stack up:",
            {
              "type": "list",
              "items": [
                "A large company abroad with a big India team is filed under its home country. Your India filter drops it.",
                "A large Indian company with most staff in sales and stores may pass your filter. Its engineering team may be twenty people."
              ]
            },
            "The number is right. It just counts payroll, not the team you want to sell to."
          ]
        },
        {
          "heading": "Where these teams show up",
          "content": [
            "Many global firms run large teams in Indian cities. They go by many names: a technology centre, an innovation hub, a shared services centre or a capability centre. Some have their own company page. Many don't, and their people list the parent company as their employer.",
            "That is why a search on India-registered companies keeps returning the same familiar names. The teams that do the work for foreign firms are filed somewhere else."
          ]
        },
        {
          "heading": "How to find them by hand",
          "content": [
            "Search for people, not companies. Then work back to the company.",
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Search for people in your target city with the roles you sell to. For the testing tool, that might be \"QA\" or \"test automation\" in Pune.",
                "Note each person's employer.",
                "Group the results by employer. A company with forty matching people in Pune has a real team there, wherever its head office is.",
                "Check the company's careers page. Open jobs in your city confirm the team is growing."
              ]
            },
            "Then size the team you sell to, not the company. Forty QA engineers in Pune is a better sign than 20,000 employees worldwide."
          ]
        },
        {
          "heading": "A ten-minute check on your own list",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Write down your five best customers in India.",
                "Look each one up in your database. Note the country on its record.",
                "Count how many are filed outside India."
              ]
            },
            "If some are, your India filter has been missing companies like your best customers. Every list built on it has the same gap."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI looks at where a company's people work, not only where it is registered. Global databases are often thin on India, Southeast Asia and the Middle East. Harvin AI was built to be strong there. It finds companies with real teams in the cities you sell into, sizes the team you care about, and finds the person who runs it.",
            "Each company comes with the reasons it fits, so you can check them.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**Isn't the head office where decisions are made?** Often the budget sits there, but the team in India usually chooses its own tools. Many deals start with the local leader.",
            "**Should I write to the India team or the head office?** Start with the person who runs the India team you sell to. Bring in the head office when the deal needs it.",
            "**How do I size a team I can't see?** Count people with the relevant roles who list the company and the city. Then check the careers page for open jobs there.",
            "Calloway Freight Systems and Ostrander Health are made-up examples."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "Isn't the head office where decisions are made?",
        "a": "Often the budget sits there, but the team in India usually chooses its own tools. Many deals start with the local leader."
      },
      {
        "q": "Should I write to the India team or the head office?",
        "a": "Start with the person who runs the India team you sell to. Bring in the head office when the deal needs it."
      },
      {
        "q": "How do I size a team I can't see?",
        "a": "Count people with the relevant roles who list the company and the city. Then check the careers page for open jobs there."
      }
    ]
  },
  {
    "slug": "use-lost-deals-to-build-a-better-target-list",
    "title": "How to use lost deals to build a better target list",
    "excerpt": "Won deals show who can buy. Lost deals show who only looks like they can. Compare the two and add the facts that split them to your list.",
    "category": "Targeting",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "4 min read",
    "image": "/blogs/covers/use-lost-deals-to-build-a-better-target-list.webp",
    "featured": false,
    "content": {
      "introduction": [
        "To use lost deals in targeting, compare the companies you lost with the companies you won, and find the facts that split them. Those facts are usually not industry or size. They are details about how each business works. Add them to your target list as checks, and you stop filling the pipeline with companies that look right and never buy."
      ],
      "sections": [
        {
          "heading": "Why won deals alone mislead you",
          "content": [
            "Most teams build their target list from their best customers. That is a good start. It has one blind spot.",
            "A list built only from wins describes what your buyers have in common. It doesn't say what separates them from the companies that took your calls, sat through a demo and walked away. Those lost companies often share the same industry and size as your wins. That is why they got on your list in the first place.",
            "So the list keeps refilling with them. Your team spends weeks on deals that end the same way."
          ]
        },
        {
          "heading": "A worked example",
          "content": [
            "Here is a made-up example. PayCrew sells payroll software for companies with staff in several countries. Its sales team reviews the last twelve deals.",
            {
              "type": "table",
              "head": [
                "Fact",
                "Won deals (6)",
                "Lost deals (6)"
              ],
              "rows": [
                [
                  "Industry",
                  "Software, design, media",
                  "Software, design, media"
                ],
                [
                  "Employees",
                  "80 to 400",
                  "90 to 450"
                ],
                [
                  "Staff in more than one country",
                  "6 of 6",
                  "2 of 6"
                ],
                [
                  "Pays staff through local agencies today",
                  "5 of 6",
                  "1 of 6"
                ],
                [
                  "Has an in-house finance team",
                  "6 of 6",
                  "3 of 6"
                ]
              ]
            },
            "Industry and size are the same on both sides. They don't predict anything here. The facts that split wins from losses are about how each company runs: staff abroad, payroll through agencies, a finance team to own the change.",
            "One of PayCrew's lost deals, Lumen Studio, is a design firm of 120 people. On paper it matched the wins. Every one of its staff worked in one country. It had no reason to buy."
          ]
        },
        {
          "heading": "How to run the comparison yourself",
          "content": [
            "You don't need a large sample. Ten to twenty closed deals is enough to see a pattern. Deals lost on price tell you about your offer, not your targeting, so set them aside.",
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Pull your recent closed deals, both won and lost. Leave out deals lost on price alone.",
                "For each company, write down three to five facts about how it works. What would make your problem urgent there?",
                "Put wins and losses side by side, as in the table above.",
                "Circle the facts that appear in most wins and few losses.",
                "Turn each one into a question you can check before a company goes on your list."
              ]
            },
            "For PayCrew, the questions become: \"Do they have staff in more than one country?\" and \"How do they pay those staff today?\""
          ]
        },
        {
          "heading": "Where to find these facts",
          "content": [
            "The facts that split wins from losses rarely sit in a database field. You find them on the company's own pages:",
            {
              "type": "list",
              "items": [
                "Careers pages show where a company is hiring and which teams are growing.",
                "About and contact pages list offices and countries.",
                "Job posts often name the tools a team uses today.",
                "News and press pages show expansion, funding and new markets."
              ]
            },
            "It takes a few minutes per company. That is slow for a list of a thousand. It is fast compared with a month of meetings that go nowhere."
          ]
        },
        {
          "heading": "A ten-minute check on your own list",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Pick three companies you lost last quarter after a demo.",
                "Write down what you knew about each before the first call.",
                "Ask: would any check have kept them off the list?"
              ]
            },
            "If the answer is yes for two of three, your targeting is missing a check. Write it down and add it before the next list goes out."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI learns from the deals you lost as well as the ones you won. You add a few customers that bought and a few that didn't. It works out what separates them and uses that to judge every company it finds. Each company comes with the reasons it fits, so your team can check the logic.",
            "That is the part most targeting skips: knowing who looks right and won't buy.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**How many lost deals do I need?** Five or six is enough to start. Choose ones that were lost on fit, not on price or timing.",
            "**What if wins and losses look identical?** Then the deciding fact isn't in what you wrote down. Ask the reps who ran the deals why each one was lost. Their answers usually point to it.",
            "**Should I remove companies like my lost deals?** Not always. Mark them lower and check the deciding fact first. Some of them will have changed since.",
            "PayCrew and Lumen Studio are made-up examples."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "How many lost deals do I need?",
        "a": "Five or six is enough to start. Choose ones that were lost on fit, not on price or timing."
      },
      {
        "q": "What if wins and losses look identical?",
        "a": "Then the deciding fact isn't in what you wrote down. Ask the reps who ran the deals why each one was lost. Their answers usually point to it."
      },
      {
        "q": "Should I remove companies like my lost deals?",
        "a": "Not always. Mark them lower and check the deciding fact first. Some of them will have changed since."
      }
    ]
  },
  {
    "slug": "qualify-companies-by-store-count-or-app-users",
    "title": "How to qualify companies by store count or app users",
    "excerpt": "Store count and app users decide fit for many sellers, and no database filter holds them. Where to find each number in a few minutes.",
    "category": "Finding companies",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "3 min read",
    "image": "/blogs/covers/qualify-companies-by-store-count-or-app-users.webp",
    "featured": false,
    "content": {
      "introduction": [
        "To qualify companies by store count or app users, find the number on the company's own channels: store locators, app store listings, press releases and job posts. Databases sort companies by industry, employees and revenue. Store count and monthly app users are business facts, and you usually have to research them yourself."
      ],
      "sections": [
        {
          "heading": "Why employees and revenue aren't enough",
          "content": [
            "Say you sell software that plans delivery routes for chains with their own vans. Your real question is simple: how many stores do they run, and do they deliver?",
            "A filter can give you companies with 500 to 2,000 employees. That might be a chain of 140 pharmacies. It might be a software company with one office. The employee count looks the same. Only one of them needs route planning.",
            "Match the number to the business. A chain is sized by locations. An online brand is sized by people using its app or site each month. A marketplace is sized by sellers. Pick the number that tells you whether your problem exists at that company."
          ]
        },
        {
          "heading": "A worked example",
          "content": [
            "Here is a made-up example. RouteRunner sells route planning for chains that deliver from their own stores. It wants chains with at least 50 stores and an in-house delivery fleet.",
            "Greenleaf Pharmacies shows up under Healthcare, 1,200 employees. Nothing in that record says \"delivery\". A quick check finds:",
            {
              "type": "table",
              "head": [
                "What to check",
                "Where it came from",
                "What it said"
              ],
              "rows": [
                [
                  "Store count",
                  "Store locator on its website",
                  "140 stores in 6 cities"
                ],
                [
                  "Delivers to homes",
                  "Its app's listing",
                  "\"Medicines delivered in 2 hours\""
                ],
                [
                  "Own vans",
                  "A job post",
                  "Hiring delivery drivers on its own payroll"
                ]
              ]
            },
            "Three facts, found in about five minutes, turn a vague healthcare company into a strong fit. None of them came from a filter."
          ]
        },
        {
          "heading": "Where to find store counts",
          "content": [
            {
              "type": "list",
              "items": [
                "**The store locator.** Most chains list every store. Count the results, or the cities.",
                "**Press releases.** Openings are announced, often with the new total.",
                "**Job posts.** Store manager openings across many cities signal a large, growing chain.",
                "**Annual reports.** Listed companies usually state the number of stores."
              ]
            },
            "Write down the date you checked. Store counts change, and an old number misleads."
          ]
        },
        {
          "heading": "Where to find app users",
          "content": [
            "App users are harder. Companies rarely publish monthly users unless the number is good.",
            {
              "type": "list",
              "items": [
                "**App store listings.** Download counts and the number of ratings give a rough size. Compare them across companies rather than reading them as exact.",
                "**Investor news.** Funding announcements often quote users or customers.",
                "**The company's own pages.** \"Trusted by 2 million shoppers\" is a claim, but a useful one."
              ]
            },
            "Treat these as ranges. You want to know if a company is large enough for your product, not the exact figure."
          ]
        },
        {
          "heading": "A ten-minute check on your own list",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Choose the one number that decides fit for you: stores, app users, sellers, countries.",
                "Pick ten companies from your current list.",
                "Find that number for each, using the sources above.",
                "Count how many clear your bar."
              ]
            },
            "If fewer than half do, your list was built on filters that don't measure your fit. The fix starts with that one number."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI checks the detail that decides fit for your business, the kind a database doesn't hold. That can be store count for a chain, monthly active users for an online business, countries served or business model. It researches each company, records what it found and where, and shows you why the company fits.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**What if a company doesn't publish the number?** Use a proxy you can see: job posts in many cities, a store locator, or app ratings. Mark the company as estimated and check it later.",
            "**How exact does the number need to be?** Not very. A range that clears your bar is enough to decide whether to reach out.",
            "**Which number should I pick?** The one that makes your problem exist. If your product only matters with many locations, use store count. If it only matters with heavy app use, use monthly users.",
            "RouteRunner and Greenleaf Pharmacies are made-up examples."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "What if a company doesn't publish the number?",
        "a": "Use a proxy you can see: job posts in many cities, a store locator, or app ratings. Mark the company as estimated and check it later."
      },
      {
        "q": "How exact does the number need to be?",
        "a": "Not very. A range that clears your bar is enough to decide whether to reach out."
      },
      {
        "q": "Which number should I pick?",
        "a": "The one that makes your problem exist. If your product only matters with many locations, use store count. If it only matters with heavy app use, use monthly users."
      }
    ]
  },
  {
    "slug": "list-looked-right-campaign-still-flopped",
    "title": "The list looked right. Why did the campaign still flop?",
    "excerpt": "When a sensible list gets few replies, the list is usually the problem, not the email. Test a sample by hand before you rewrite anything.",
    "category": "Targeting",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "3 min read",
    "image": "/blogs/covers/list-looked-right-campaign-still-flopped.webp",
    "featured": false,
    "content": {
      "introduction": [
        "When a campaign with a sensible list gets few replies, the cause is usually the list, not the email. The companies matched your filters but didn't have the problem you solve, or the contacts weren't the people who decide. You can test this in an hour by checking a sample of the list by hand, before you rewrite a single subject line."
      ],
      "sections": [
        {
          "heading": "What usually gets blamed",
          "content": [
            "The campaign goes out. Replies are thin. The team looks for the problem where it is easiest to see.",
            "The subject line gets rewritten. The opening line gets shorter. A new sequence is tested. Each change takes a week to judge, and each one moves the numbers a little or not at all.",
            "The list rarely gets questioned, because it looked right. Every company was in the right industry, the right size and the right country. That is exactly why it is hard to suspect."
          ]
        },
        {
          "heading": "Where the list goes wrong",
          "content": [
            "A list can pass every filter and still miss in three ways.",
            "**The companies don't have the problem.** They match the label, not the need. A filter for \"Retail\" returns shops that sell online only, when you sell to chains with stores.",
            "**The contacts can't buy.** The title matched a keyword. The person does nearby work, or sits too junior to say yes.",
            "**The timing is wrong.** The company needed this last year and has already chosen a tool. Nothing on the record tells you that.",
            "Any one of these can turn a good email into a bad campaign. Your email was read by the wrong people."
          ]
        },
        {
          "heading": "A worked example",
          "content": [
            "Here is a made-up example. A team sends 400 emails to retail companies of 200 to 1,000 employees and gets very few replies. They rewrite the email twice. Nothing changes.",
            "Then someone checks 40 companies from the list by hand. Fewer than half run physical stores. Of those, several emails went to finance staff, not to the store operations team. The email was fine. Most of it was read by people with no reason to answer."
          ]
        },
        {
          "heading": "How to test your list before you change the email",
          "content": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                "Take a random sample of 30 to 50 companies from the campaign.",
                "For each one, answer two questions by hand. Does this company have the problem we solve? Is this contact the person who decides?",
                "Mark each row yes or no.",
                "Look at the share of rows with two yeses."
              ]
            },
            "If that share is low, your next fix is the list. A better email sent to the same companies will meet the same silence."
          ]
        },
        {
          "heading": "What a good list is built on",
          "content": [
            "A good list starts from the business, not the filter. Describe what makes a company need you: how it works, how big the problem is, what it uses today. Then decide which filters can find that, and which facts you will check by hand.",
            "Check the people the same way. Write down the work your buyer does, and find the person who does it.",
            "It is slower to build. It is faster than three months of rewriting emails to the wrong audience."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "Harvin AI builds the list from your business. You describe what you sell, who bought and who didn't. It finds companies that have the need, checks the detail that decides fit, and finds the person who decides. Each company comes with the reasons it fits, so you can test the list before a single email goes out.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**How big should my test sample be?** Thirty companies is enough to see a pattern. Fifty is better if the list is large.",
            "**What if the list passes the test and replies are still low?** Then look at the message and the offer. You will know the email is the problem, not a guess.",
            "**Can I fix a list that's already been sent?** Yes. Remove the companies that failed the check, find the right contact at the ones that passed, and write to them fresh.",
            "The campaign above is a made-up example."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "How big should my test sample be?",
        "a": "Thirty companies is enough to see a pattern. Fifty is better if the list is large."
      },
      {
        "q": "What if the list passes the test and replies are still low?",
        "a": "Then look at the message and the offer. You will know the email is the problem, not a guess."
      },
      {
        "q": "Can I fix a list that's already been sent?",
        "a": "Yes. Remove the companies that failed the check, find the right contact at the ones that passed, and write to them fresh."
      }
    ]
  },
  {
    "slug": "build-a-b2b-list-from-the-business-not-the-label",
    "title": "How to build a B2B list from the business, not the label",
    "excerpt": "Six steps you can follow by hand: what makes a company need you, who bought and who didn't, the fact that decides fit and the person who decides.",
    "category": "Targeting",
    "author": {
      "name": "Harvin AI",
      "role": "B2B company discovery and research",
      "image": "/harvin-mark.png",
      "bio": "Harvin AI helps B2B teams find the companies that actually need what they sell, including the ones their database misses. Describe your business once, and it finds companies by what they do, shows why each one fits, and finds the person who decides."
    },
    "date": "Nov 29, 2026",
    "readTime": "4 min read",
    "image": "/blogs/covers/build-a-b2b-list-from-the-business-not-the-label.webp",
    "featured": false,
    "content": {
      "introduction": [
        "To build a B2B list from the business, start by writing down what makes a company need you. Then find companies by what they do, check the one fact that decides fit, and find the person who owns the problem. Filters come last, as a way to narrow the search, not as the definition of your market."
      ],
      "sections": [
        {
          "heading": "Why start from the business",
          "content": [
            "Ask a sales leader what their best customer looks like, and you get a rich answer. Chains with more than twenty stores. Opening new sites. Selling through an app. Paying suppliers abroad.",
            "Ask them to find those companies in a database, and the answer shrinks to a few filters. Industry. Revenue. Employee count. Location. Job title.",
            "The rich answer is what decides a sale. The filters are what you can search. A list built only from filters finds companies that match the filters. These steps keep the rich answer in charge."
          ]
        },
        {
          "heading": "Step 1: Write down what makes a company need you",
          "content": [
            "Finish this sentence three or four ways: \"A company needs us when it…\"",
            "For a company selling ordering software to cafés, that might be:",
            {
              "type": "list",
              "items": [
                "runs more than ten cafés",
                "takes orders for pickup or delivery",
                "is opening new sites this year"
              ]
            },
            "Keep each one to a fact you could check. \"Is growing fast\" is too vague. \"Is opening new sites\" is something you can see."
          ]
        },
        {
          "heading": "Step 2: Learn from who bought and who didn't",
          "content": [
            "Look at five customers who bought and five companies that didn't. Which of your step 1 facts were true for the buyers and false for the others? Keep those. Drop the ones that were true for both.",
            "This step is easy to skip. It is the one that stops your list filling up with companies that look right and won't buy."
          ]
        },
        {
          "heading": "Step 3: Find companies by what they do",
          "content": [
            "Search the words companies use about themselves. \"Café chain\", \"coffee shops in 12 cities\", \"order ahead\". Look in company descriptions, websites and job posts, not only the industry field.",
            "Your best customers may sit under several industry labels. A café chain can be listed as Retail, Food and Beverage, or Restaurants. Search them all, or search the description instead."
          ]
        },
        {
          "heading": "Step 4: Check the fact that decides fit",
          "content": [
            "For each company, find the one or two facts from step 1. Count the cafés on the store locator. Check the app for ordering. Read the news for openings.",
            "Record what you found and where. A list where every row says why it is there is easy to trust and easy to hand over."
          ]
        },
        {
          "heading": "Step 5: Find the person who owns the problem",
          "content": [
            "Write down the work your buyer does: \"runs café operations\", \"owns the ordering app\". Search people by those words, not only by one standard title.",
            "If the brand's page has nobody who fits, check the group that owns it. Senior people are often listed there."
          ]
        },
        {
          "heading": "Step 6: Get a contact you can use",
          "content": [
            "Find a work email and, if you call, a direct phone number. Check the email before you send. A wrong contact wastes the work in steps 1 to 5."
          ]
        },
        {
          "heading": "A ten-minute check on your own list",
          "content": [
            "Take your last list and pick ten rows. For each, ask: can I say in one sentence why this company needs us, and why this person is the right one?",
            "If you can't for most rows, the list was built from filters. Rebuild the next one from step 1."
          ]
        },
        {
          "heading": "Where Harvin AI fits",
          "content": [
            "These steps work by hand. They are slow, which is why most lists skip them. Harvin AI was built by people who did this work for nearly 80 B2B companies over four years. It does every step for you.",
            "You describe your business once: what you sell, who bought and who didn't. It finds companies by what they do, checks the detail that decides fit, finds the person who decides and gets their work email and phone. Every company comes with the reasons it fits.",
            "Start free at harvin.ai."
          ]
        },
        {
          "heading": "Questions people ask",
          "content": [
            "**Do I still need filters?** Yes, to narrow the search by country or size. Use them after you know what you are looking for, not instead of it.",
            "**How long does this take by hand?** A few minutes per company for steps 4 to 6. Most of the time goes into research, which is why lists built this way are rare.",
            "**What if I don't have lost deals to compare?** Use companies that took a meeting and went quiet. They are the closest thing to a lost deal."
          ]
        }
      ]
    },
    "faq": [
      {
        "q": "Do I still need filters?",
        "a": "Yes, to narrow the search by country or size. Use them after you know what you are looking for, not instead of it."
      },
      {
        "q": "How long does this take by hand?",
        "a": "A few minutes per company for steps 4 to 6. Most of the time goes into research, which is why lists built this way are rare."
      },
      {
        "q": "What if I don't have lost deals to compare?",
        "a": "Use companies that took a meeting and went quiet. They are the closest thing to a lost deal."
      }
    ]
  }
];

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getAllBlogSlugs(): string[] {
  return blogPosts.map((post) => post.slug);
}

export function getRelatedPosts(slug: string, limit: number = 3): BlogPost[] {
  const currentPost = getBlogBySlug(slug);
  if (!currentPost) return [];
  return blogPosts.filter((post) => post.slug !== slug && post.category === currentPost.category).slice(0, limit);
}
