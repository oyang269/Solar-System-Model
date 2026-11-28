'use strict';

// Each lesson has a topic, explanation, model task, and three four-option questions.
// The first option in each question is correct. The quiz shuffles the options.
const curriculum = {
  science: {
    name: 'Science', icon: '◎', color: '#7657e8', short: 'Explore the Solar System in 3D.',
    visual: 'Orbital simulator',
    lessons: [
      ['Our Sun and Earth', 'The Sun is a star. Earth is a planet that travels around the Sun. That trip is called an orbit.', 'Find Earth in the model. Watch it move around the bright Sun.',
        ['Which object is a star?', 'Sun', 'Earth', 'Moon', 'Mars'], ['Where do we live?', 'Earth', 'Venus', 'Neptune', 'Saturn'], ['Earth travels around which object?', 'Sun', 'Mars', 'Jupiter', 'Moon'], [ 'What gives Earth most of its daylight?', 'Sun', 'Saturn', 'Moon', 'Mars'], ['Which is a planet?', 'Earth', 'Sun', 'A comet', 'The Moon'], ['What is the name of our star?', 'Sun', 'Earth', 'Mars', 'Venus']],
      ['Rocky and giant worlds', 'Earth and Mars are rocky planets. Jupiter is a gas giant. Neptune is an ice giant.', 'Select Earth, Jupiter and Neptune. Compare their colors, surfaces and classifications.',
        ['Which is a rocky planet?', 'Mars', 'Jupiter', 'Saturn', 'Neptune'], ['Which is an ice giant?', 'Neptune', 'Mercury', 'Earth', 'Jupiter'], ['Which is a gas giant?', 'Jupiter', 'Mars', 'Earth', 'Venus'], ['Which is the closest planet to the Sun?', 'Mercury', 'Mars', 'Jupiter', 'Neptune'], ['Which giant has broad visible rings?', 'Saturn', 'Mercury', 'Venus', 'Earth'], ['Which is the largest planet?', 'Jupiter', 'Earth', 'Neptune', 'Mars']],
      ['Days, years and orbits', 'Rotation is a spin about an axis. Revolution is travel around another object. One Earth revolution defines a year.', 'Compare the rotation and orbital periods of Earth and Mars in their information panels.',
        ['What defines a planet’s year?', 'One orbit around the Sun', 'One axial spin', 'One moonrise', 'One sunrise'], ['What causes a daily cycle on Earth?', 'Axial rotation', 'Earth’s orbit', 'Solar flares', 'Jupiter’s gravity'], ['Which planet has the shortest year?', 'Mercury', 'Earth', 'Saturn', 'Neptune'], ['What is an axis in this model?', 'An imaginary line a planet spins around', 'A crater', 'The orbit itself', 'A distant star'], ['Which motion takes Earth about one day?', 'A rotation', 'A revolution around the Sun', 'A trip to Mars', 'An orbit of Jupiter'], ['What describes a sidereal rotation period?', 'One spin measured relative to distant stars', 'One orbit measured from Earth', 'The duration of a season', 'The time between two new moons']],
      ['Scale and orbital speed', 'In a true-scale model, a single conversion factor applies to diameters and distances. Planets farther from the Sun generally take longer to orbit.', 'Toggle True Scale Preview, then return to Explorer View and compare Mercury’s motion with Jupiter’s.',
        ['What uses the same conversion in True Scale Preview?', 'Diameters and orbital distances', 'Temperatures and distances', 'Moon counts and masses', 'Years and kilometres'], ['Which completes an orbit first?', 'Mercury', 'Neptune', 'Saturn', 'Jupiter'], ['Why do planets look tiny in true scale?', 'Orbital distances dwarf planet diameters', 'Planet sizes are randomized', 'The Sun has no width', 'Orbits shorten as you zoom'], ['What does Explorer View do to make the system readable?', 'It compresses distances and enlarges planet displays', 'It removes all planets', 'It turns every orbit into the same size', 'It replaces the Sun'], ['Which planet takes longer to orbit?', 'Jupiter', 'Mercury', 'Earth', 'Mars'], ['What does AU measure?', 'Distance', 'Temperature', 'Mass', 'Speed']],
      ['Orbital models and Kepler’s laws', 'Kepler’s third law relates orbital period squared to semimajor axis cubed for bodies orbiting the same dominant mass. The explorer approximates orbits as circular and coplanar.', 'Compare Earth’s and Jupiter’s semimajor axes and periods. Decide what a circular model leaves out.',
        ['If orbital radius grows by a factor of four, what happens to the period?', 'It increases by a factor of eight', 'It doubles', 'It increases by four', 'It stays fixed'], ['What do circular paths omit?', 'Changes in distance along eccentric orbits', 'All orbital motion', 'The difference in orbital periods', 'The position of the Sun'], ['For the same central mass, period squared scales with what?', 'Semimajor axis cubed', 'Orbital radius squared', 'Planet diameter', 'Planet temperature'], ['In a circular model, what does gravity provide?', 'Centripetal acceleration', 'Constant outward thrust', 'A third spatial dimension', 'A change in planetary mass'], ['What does coplanar mean?', 'The orbits share a plane', 'The orbits have equal radii', 'The planets have equal temperatures', 'The planets never move'], ['If the semimajor axis doubles, by what factor does period squared increase?', '8', '2', '4', '16']]
    ]
  },
  math: {
    name: 'Mathematics', icon: '∑', color: '#288be8', short: 'Move points, explore shapes, and graph functions.',
    visual: 'Function and geometry visualizer',
    lessons: [
      ['Count and compare', 'A number line puts numbers in order. Numbers get bigger as you move right. A triangle has three straight sides.', 'Move the dot right by one step. Then switch to the shape model and count its corners.',
        ['What comes after 3?', '4', '2', '1', '3'], ['How many sides does a triangle have?', '3', '2', '4', '5'], ['Which number is farthest right?', '6', '1', '3', '4']],
      ['Sides and perimeter', 'Perimeter is the distance around a shape. A square has four equal sides, so its perimeter is four times its side length.', 'Change the side length on the square. Predict the new perimeter before checking.',
        ['What is the perimeter of a square with side length 3?', '12', '6', '9', '3'], ['How many equal sides does a square have?', '4', '2', '3', '5'], ['What does perimeter measure?', 'Distance around', 'Space inside', 'Height only', 'A corner angle']],
      ['Coordinates and patterns', 'Coordinates describe a position as (x, y). Move along the horizontal x-axis first, then along the vertical y-axis.', 'Move the point on the grid and predict its position before checking the coordinates.',
        ['Which coordinate is written first?', 'x', 'y', 'z', 'Both at once'], ['Which point lies on the y-axis?', '(0, 4)', '(4, 0)', '(4, 4)', '(2, 4)'], ['What is the origin?', '(0, 0)', '(0, 1)', '(1, 0)', '(1, 1)']],
      ['Linear and quadratic graphs', 'In y = ax + b, a controls slope and b is the y-intercept. A quadratic graph bends into a parabola because it contains x².', 'Compare y = ax with y = ax². Change a from positive to negative and observe the shape.',
        ['What does a control in y = ax + b?', 'Slope', 'The x coordinate', 'The origin', 'The units'], ['What shape does y = x² make?', 'Parabola', 'Circle', 'Straight line', 'Square'], ['Where does y = 2x + 3 cross the y-axis?', '(0, 3)', '(3, 0)', '(0, 2)', '(2, 0)']],
      ['Periodic functions and transformations', 'In y = a sin(x), the amplitude is |a| and the period is 2π radians. Changing the coefficient of x changes the period.', 'Compare linear, quadratic and sine curves. Change a and observe which features stay fixed.',
        ['What is the amplitude of y = −3 sin(x)?', '3', '−3', 'π', '6'], ['What is the period of sin(2x)?', 'π', '2π', '4π', '1'], ['Which transformation changes the amplitude only?', 'Multiply the output by 2', 'Add 2 to x', 'Multiply x by 2', 'Add 2 to the output']]
    ]
  },
  english: {
    name: 'English', icon: 'Aa', color: '#d86a86', short: 'Build sentences, stories, and arguments.',
    visual: 'Language builder',
    lessons: [
      ['Sounds and sentences', 'A word can start with a sound like /s/. A sentence can name someone or something and tell what they do.', 'Choose a who and a doing word. Read your sentence aloud and listen to its first sound.',
        ['Which word starts with the same sound as sun?', 'sock', 'map', 'dog', 'bat'], ['Which word tells an action?', 'runs', 'cat', 'chair', 'red'], ['Which mark can end a statement?', 'Full stop', 'Comma', 'Apostrophe', 'Hyphen']],
      ['Story beginnings and endings', 'Stories introduce a character, show a problem, and end with what happens after the character responds.', 'Choose a character, problem, and ending. Check that the ending addresses the problem.',
        ['What introduces a story’s character?', 'Beginning', 'Ending', 'Caption', 'Glossary'], ['What creates a challenge for the character?', 'Problem', 'Title', 'Full stop', 'Setting alone'], ['What is a setting?', 'Where and when a story happens', 'How the story is printed', 'The final sentence', 'A list of words']],
      ['Sentence structure', 'A clause has a subject and a verb. An independent clause can stand alone. A dependent clause needs another clause to complete its meaning.', 'Combine an independent clause and a dependent clause. Read it in both possible orders.',
        ['Which can stand alone?', 'The storm ended.', 'Because the storm ended', 'After the storm', 'Beneath the old bridge'], ['What links a reason to a main clause?', 'Because', 'Table', 'Quickly', 'Blue'], ['Which word is the verb in “The author writes clearly”?', 'writes', 'author', 'the', 'clearly']],
      ['Evidence and literary devices', 'A literary analysis paragraph makes a claim, supports it with evidence, and explains how a technique creates an effect. A metaphor describes one thing as another.', 'Choose a claim, textual example, and explanation. Check whether the evidence directly supports the claim.',
        ['Which is a metaphor?', 'Time is a thief.', 'Time moves like a slow river.', 'The clock reads two.', 'The lesson ended.'], ['What is the job of evidence?', 'Support a claim', 'Repeat the title', 'Replace the explanation', 'List unrelated details'], ['Which sentence analyzes an effect?', 'The metaphor makes time feel threatening.', 'The text mentions time.', 'The quotation is short.', 'The author wrote a sentence.']],
      ['Thesis and rhetorical analysis', 'A defensible thesis makes a specific, contestable claim. Rhetorical analysis connects an author’s choices to audience, context, and purpose.', 'Assemble a thesis, rhetorical example and audience effect. Test whether the argument says how and why the author persuades.',
        ['Which thesis is most defensible?', 'The speech uses repetition to turn private worry into shared resolve.', 'The speech exists.', 'The speaker used many words.', 'Everyone always agrees.'], ['What does pathos appeal to?', 'Emotion', 'Source chronology', 'Sentence length', 'Mathematical certainty'], ['What usually distinguishes analysis from summary?', 'It explains how a choice achieves a purpose', 'It repeats the plot', 'It gets rid of all evidence', 'It lists authors by date']]
    ]
  },
  history: {
    name: 'History', icon: '◷', color: '#c47a39', short: 'Place events in time and examine evidence.',
    visual: 'Timeline and civilization explorer',
    lessons: [
      ['Before and after', 'A timeline puts events in order. Things that happened earlier appear first.', 'Select each event in order. Say what happened before and after it.',
        ['Which happens first in a school day?', 'Arriving', 'Lunch', 'Going home', 'Dinner'], ['What does a timeline show?', 'Order of events', 'A recipe', 'Shape sizes', 'A weather forecast'], ['What can show life long ago?', 'An old photograph', 'A future plan', 'Tomorrow’s schedule', 'A blank page']],
      ['Ancient communities', 'Ancient communities used rivers for water, farming and transport. The Nile supported life in ancient Egypt.', 'Compare the Nile and Mesopotamia entries. Look for the ways rivers helped both communities.',
        ['Which river supported ancient Egypt?', 'Nile', 'Amazon', 'Thames', 'Murray'], ['Why did rivers help farmers?', 'They supplied water', 'They removed sunlight', 'They made fields dry', 'They stopped seeds growing'], ['What can an excavated pot tell us?', 'How people stored or prepared things', 'Tomorrow’s weather', 'Exactly what everyone thought', 'Future inventions']],
      ['Civilizations and exchange', 'Trade routes spread goods and ideas. An object from a distant region can provide evidence of contact between societies.', 'Explore the trade timeline and compare what traveled along overland and maritime routes.',
        ['What did trade routes carry besides goods?', 'Ideas and techniques', 'Only rain', 'Nothing', 'Entire oceans'], ['Which artifact might show long-distance trade?', 'A coin minted in a distant city', 'A modern reproduction', 'An undated sketch', 'A local stone with no markings'], ['What helped ships connect distant ports?', 'Navigation and knowledge of winds', 'Ignoring the seasons', 'Removing sails', 'Closing harbors']],
      ['Primary sources and perspective', 'A primary source comes from the period or event under study. Its author, audience and purpose shape what it reveals.', 'Open an event and its source example. Identify one question the source can answer and one it leaves open.',
        ['Which is a primary source for 1918?', 'A diary written in 1918', 'A modern timeline', 'A textbook published in 2020', 'A recent historical novel'], ['Why compare sources?', 'To corroborate claims and find differences', 'To ignore conflicting evidence', 'To erase context', 'To avoid citations'], ['What affects the perspective in a political poster?', 'Its audience and purpose', 'Only the paper size', 'Its current shelf', 'The order it was found']],
      ['Historical causation and interpretation', 'Historical explanations distinguish long-term conditions from immediate triggers. Historians test interpretations against multiple sources and account for gaps.', 'Compare industrialization, wartime disruption and decolonization. Separate conditions, triggers and consequences.',
        ['What is an immediate trigger?', 'An event that sets change in motion', 'A condition that always exists', 'A source published much later', 'A consequence only'], ['What makes an interpretation stronger?', 'Corroborated evidence and attention to counterexamples', 'A single unexamined quote', 'Ignoring conflicting records', 'Agreement with personal beliefs'], ['Why can two historians disagree?', 'They may weigh evidence and explanations differently', 'Primary sources are always identical', 'Every event has just one condition', 'Dates never matter']]
    ]
  },
  geography: {
    name: 'Geography', icon: '◇', color: '#248e76', short: 'Compare biomes, climates, and plate boundaries.',
    visual: 'Interactive world regions map',
    lessons: [
      ['Land and water', 'Maps show where places are. Oceans are large areas of salty water. Continents are large areas of land.', 'Select a region on the map. Point to land and water and name each one.',
        ['Which is an ocean?', 'Pacific', 'Africa', 'Europe', 'Asia'], ['What is a continent?', 'A large area of land', 'A river', 'A weather report', 'A single city'], ['What can a map show?', 'Where a place is', 'What every person thinks', 'Tomorrow’s meal', 'A song’s sound']],
      ['Hot, cold and wet places', 'Places near the equator are often warm. Rainforests get lots of rain. Deserts get very little precipitation.', 'Compare the Amazon, Sahara and Greenland. Use the climate notes to describe each one.',
        ['Which environment usually gets the most rain?', 'Tropical rainforest', 'Hot desert', 'Polar desert', 'Dry steppe'], ['Where is the Sahara?', 'Africa', 'Europe', 'South America', 'Antarctica'], ['Which place is typically coldest?', 'Greenland’s ice sheet', 'The Amazon', 'The Sahara', 'Equatorial islands']],
      ['Biomes and climate', 'A biome is a broad ecological region. Its temperature and rainfall affect what vegetation can grow. Elevation can also change local conditions.', 'Compare vegetation in the Amazon and Sahara. Explain how differences in rainfall affect the plants.',
        ['What helps define a biome?', 'Climate and vegetation', 'Only country borders', 'Calendar dates', 'Road names'], ['What generally happens to air temperature with height?', 'It decreases', 'It always increases', 'It always stays fixed', 'It becomes rainfall'], ['What does climate describe?', 'Long-term weather patterns', 'One afternoon’s rain', 'A single wind gust', 'Tomorrow’s temperature only']],
      ['Tectonic plates and landforms', 'Earth’s lithosphere is divided into moving plates. Where plates converge, subduction or collision can help form trenches, volcanoes or mountain ranges.', 'Compare the Andes and Himalaya regions. Identify what collides or subducts in each.',
        ['What forms much of the Andes volcanism?', 'Oceanic plate subduction', 'Continental plates spreading apart there', 'Desert winds alone', 'Ocean tides'], ['What helped raise the Himalaya?', 'Continental collision', 'A hot desert', 'A river delta', 'Glacial melting alone'], ['What occurs at a divergent boundary?', 'Plates move apart', 'Plates permanently stop', 'Continents vanish instantly', 'Plates all move north']],
      ['Earth systems and regional risk', 'Environmental risk depends on a physical hazard, exposure, and vulnerability. The same earthquake can have different impacts in different communities.', 'Compare a subduction-zone coast with a desert region. Identify a hazard, who is exposed, and one adaptation.',
        ['What is exposure?', 'People and assets located where a hazard can occur', 'How often a hazard happens', 'The magnitude of every event', 'A climate average'], ['Which change reduces earthquake vulnerability?', 'Retrofitting buildings', 'Increasing building weakness', 'Removing warning plans', 'Crowding exits'], ['Which can generate a tsunami?', 'Sudden displacement of the seafloor', 'A steady sea breeze', 'Seasonal humidity', 'Desert dust alone']]
    ]
  },
  django: {
    name: 'Django Framework', icon: '◈', color: '#5776ac', short: 'Trace requests through Python’s Django framework.',
    visual: 'Interactive code walkthrough',
    lessons: [
      ['Pages and addresses', 'A website page has an address. Django uses the address to choose what to show.', 'Select Routing and View in the walkthrough. Trace what happens when someone opens the home page.',
        ['What tells a browser which page to ask for?', 'An address', 'A font', 'A color', 'A picture'], ['Which step decides what the page says?', 'View', 'Browser zoom', 'Keyboard', 'Screen brightness'], ['What does a browser receive?', 'A response', 'A door key', 'A pencil', 'A paper map']],
      ['Routes and templates', 'A URL route points to a view. A template gives the resulting HTML a structure and places to insert values.', 'Select Routing, View and Template. Find where the title is sent and where it appears.',
        ['What lets Django match an address to a view?', 'URL routing', 'A font', 'A database row', 'A CSS selector'], ['What helps build the HTML page?', 'Template', 'Keyboard', 'URL fragment', 'Browser history'], ['Who receives the response?', 'The browser', 'A static heading', 'A Python variable', 'The URL pattern']],
      ['Models, views and templates', 'A model describes stored data. A view handles the request and gathers data. A template renders the output using that data.', 'Follow the Model → View → Template steps. Identify where the database is queried.',
        ['Where is the data structure described?', 'Model', 'Template', 'Navigation bar', 'URL fragment'], ['What receives the request in MVT?', 'View', 'Model field', 'HTML heading', 'CSS class'], ['What normally formats the resulting HTML?', 'Template', 'Migration', 'Password hasher', 'URL converter']],
      ['URL routing and dynamic views', 'Django can capture part of a URL and pass it as a named argument to a view. A view uses that value to retrieve data and render a template.', 'Step through the routing and view examples. Trace where lesson_id comes from and how it reaches the model query.',
        ['What does <int:lesson_id> capture?', 'An integer passed to the view', 'An HTML attribute', 'A session cookie', 'A template name'], ['What is get_object_or_404 useful for?', 'Returning a 404 when a matching object is absent', 'Creating an account', 'Adding a CSS rule', 'Generating a password'], ['Which component names fields such as title?', 'Model', 'URL path', 'Browser', 'Authentication cookie']],
      ['Authentication and access control', 'Authentication verifies identity. Authorization controls access. Django stores password hashes and associates a logged-in user with a server-side session.', 'Inspect Auth and View. Follow the login form validation, session creation, and protected view.',
        ['What protects a view from anonymous access?', '@login_required', 'A CSS class', 'An HTML title', 'A public link'], ['What should a logout form include?', 'A CSRF token on a POST request', 'A password in the URL', 'A plain-text password in JavaScript', 'A disabled submit button'], ['What does Django store for a password?', 'A salted password hash', 'A raw password', 'Only the username', 'An HTML template']]
    ]
  }
};

const historyEntries = [
  [['Before school', 'Pack your bag. A dated note can help you remember when it happened.'], ['Morning', 'Arrive at school and start your first lesson.'], ['After school', 'Go home. A timeline puts this after the morning.']],
  [['c. 3000 BCE · Nile', 'The Nile supplied water and fertile soil. Objects from ancient Egypt show how people stored grain and prepared food.'], ['c. 3000 BCE · Mesopotamia', 'Communities along the Tigris and Euphrates built irrigation systems. Clay tablets preserve records of goods.'], ['c. 2500 BCE · Indus', 'The cities of the Indus region had planned streets and drainage. Archaeologists study buildings and seals.']],
  [['c. 130 BCE · Silk Roads', 'Overland networks connected East and Central Asia. Textiles and coins reveal contact.'], ['c. 800 CE · Indian Ocean', 'Merchants used seasonal monsoon winds to travel between ports. Ceramics help trace trade.'], ['c. 1400 CE · Swahili Coast', 'East African port cities connected coastal and inland trade. Archaeologists find imported pottery in coastal settlements.']],
  [['1492 · Atlantic voyages', 'A ship log can describe the route, but it gives the crew’s perspective.'], ['1789 · French Revolution', 'The Declaration of the Rights of Man and of the Citizen shows stated ideals. Compare those ideals with who could exercise them.'], ['1918 · Armistice', 'A contemporary diary records personal experience. An official agreement answers different questions about the terms.']],
  [['c. 1760 · Industrialization', 'Technology, capital and labor patterns developed over decades. Factory records and worker testimony show different effects.'], ['1914 · First World War', 'An assassination was an immediate trigger. Alliances and rivalries provide longer-term context.'], ['1947 · Indian independence', 'Long organizing campaigns and wartime pressures shaped decolonization. Compare government records with movement accounts.']]
];

const worldRegions = [
  ['Amazon', 'South America', 'Hot, wet tropical rainforest with dense vegetation.', 'Rainfall and heat support very diverse vegetation. Floodplains face seasonal flood risk.', 185, 153],
  ['Sahara', 'Africa', 'Hot desert with very low rainfall.', 'Subtropical dry air contributes to deserts. Water storage can reduce drought vulnerability.', 312, 105],
  ['Greenland', 'North Atlantic', 'Polar climate with a large ice sheet.', 'Ice-sheet change affects sea levels. High latitude limits incoming solar energy in winter.', 261, 43],
  ['Andes', 'Western South America', 'High mountains with climates that vary by elevation.', 'The oceanic Nazca Plate subducts beneath South America, creating earthquakes, volcanism and tsunami risk.', 160, 186],
  ['Himalaya', 'Southern Asia', 'High mountains with cold conditions at elevation.', 'Collision between India and Eurasia raises mountains and creates earthquake risk.', 446, 93],
  ['Pacific', 'Pacific Ocean', 'Large ocean with climates ranging from tropical to polar.', 'Many plate boundaries around the Pacific contribute to frequent earthquakes and volcanism.', 72, 134]
];

const djangoSteps = [
  ['Routing', 'path("lessons/<int:lesson_id>/", views.lesson, name="lesson")', 'Django matches the address and passes lesson_id to the view.'],
  ['Model', 'class Lesson(models.Model):\n    title = models.CharField(max_length=120)', 'The model describes what the database stores for each lesson.'],
  ['View', '@login_required\ndef lesson(request, lesson_id):\n    lesson = get_object_or_404(Lesson, pk=lesson_id)\n    return render(request, "lesson.html", {"lesson": lesson})', 'The view checks access, retrieves a lesson and sends it to the template.'],
  ['Template', '<h1>{{ lesson.title }}</h1>\n<p>Welcome, {{ request.user.username }}</p>', 'The template inserts values into the HTML response.'],
  ['Auth', 'form = AuthenticationForm(request, data=request.POST)\nif form.is_valid():\n    login(request, form.get_user())\n    return redirect("home")', 'Django validates credentials and associates the user with the session.']
];
