'use strict';

// Notes use stable subject/topic IDs. Each row gives an introduction, an extension,
// a model task, a four-option check, and a second applied check.
const topicCatalog = {
  science: {
    astronomy: ['Astronomy & Space'],
    physics: ['Physics', 'Forces change how things move. The same push moves a lighter object more easily.', 'Newton’s second law relates net force, mass and acceleration: a = F/m.', 'Change the force or mass. Compare how far each object moves in one modelled second.',
      ['Which object speeds up more under the same force?', 'The lighter object', 'The heavier object', 'Both equally', 'Neither moves'],
      ['What is the acceleration of a 2 kg object under a net force of 6 N?', '3 m/s²', '12 m/s²', '8 m/s²', '4 m/s²']],
    chemistry: ['Chemistry', 'Tiny particles make up matter. In a solid they stay close together. In a gas they spread out.', 'Heating raises average particle kinetic energy. Phase also depends on pressure and the substance, so this model uses illustrative transition points.', 'Move the temperature slider and compare the arrangement and motion of particles.',
      ['In which state can particles spread farthest apart?', 'Gas', 'Solid', 'Ice', 'Frozen metal'],
      ['What increases on average as temperature rises?', 'Particle kinetic energy', 'Individual particle mass', 'Proton count', 'Chemical purity']],
    biology: ['Biology', 'Plants use light to make sugars. Those sugars help a plant grow.', 'Photosynthesis uses light energy to convert carbon dioxide and water into sugars. At high light levels another factor can limit the rate.', 'Increase light intensity and look for the point where the growth curve levels off.',
      ['What energy source does a green plant use to make sugar?', 'Light', 'Sound', 'Wind', 'Magnetism'],
      ['Why can photosynthesis plateau at high light intensity?', 'Another input can become limiting', 'Light destroys all plant cells at once', 'Carbon stops existing', 'All plants stop using water']],
    earth: ['Earth & Environmental Science', 'Rain can wash soil downhill. Plant roots help hold soil in place.', 'Vegetation reduces runoff and erosion by intercepting rain, improving infiltration and stabilizing sediment.', 'Increase plant cover and compare the modelled runoff and transported sediment.',
      ['What can help hold soil in place?', 'Plant roots', 'Bare pavement', 'Strong runoff', 'Removing plants'],
      ['Which process can reduce overland flow?', 'Water infiltrating soil', 'Soil compaction', 'Replacing soil with sealed pavement', 'Increasing storm intensity']]
  },
  math: {
    algebra: ['Algebra', 'A letter can stand for an unknown number. Keep both sides of an equation equal.', 'Isolate a variable by applying equivalent operations to both sides.', 'Use the sliders to build an example and explain how you could solve it backwards.',
      ['What makes x + 2 = 5 true?', '3', '2', '5', '7'], ['Solve 3x − 4 = 11.', '5', '7', '3', '11']],
    geometry: ['Geometry', 'Shapes have sides and corners. Measuring around a shape gives its perimeter.', 'Area measures surface. Similar shapes scale perimeter by k and area by k².', 'Change the side length of the square and compare its area with its perimeter.',
      ['How many corners does a square have?', '4', '2', '3', '6'], ['If every side triples, what happens to area?', 'It grows by a factor of 9', 'It triples', 'It grows by a factor of 6', 'It stays fixed']],
    calculus: ['Calculus & Trig', 'A slope shows how steep a line is. On a curve, steepness can change from place to place.', 'The derivative of sin(x) is cos(x) for radian input. The derivative gives the tangent’s slope.', 'Slide the marked x-value and compare the curve’s tangent slopes.',
      ['Which line is steeper?', 'A rise of 4 over a run of 2', 'A rise of 1 over a run of 2', 'A flat line', 'A rise of 1 over a run of 4'],
      ['What is the derivative of sin(x) in radians?', 'cos(x)', '−cos(x)', 'tan(x)', 'sin(x)²']],
    statistics: ['Statistics', 'The mean is what everyone would get if the total were shared equally.', 'The mean is sensitive to an extreme observation. The median depends on order and is more resistant.', 'Change the last measurement and compare the mean with the median.',
      ['What is the mean of 2, 4 and 6?', '4', '2', '6', '12'], ['Which statistic is generally less sensitive to an outlier?', 'Median', 'Maximum', 'Range', 'Mean']]
  },
  english: {
    creative: ['Creative Writing', 'Stories introduce a character, put something in their way, and show what happens next.', 'A story’s turning point changes the character’s choices. Specific sensory details help show why it matters.', 'Combine a character, obstacle and choice, then revise the ending.',
      ['Which is a story obstacle?', 'The bridge is closed', 'The title is printed', 'A page number', 'A full stop'], ['What makes a turning point meaningful?', 'It changes what the character can or will do', 'It repeats the opening unchanged', 'It needs no consequence', 'It lists page numbers']],
    rhetoric: ['Essay & Rhetoric', 'Make a point and give a reason someone else can understand.', 'A defensible thesis makes an arguable claim. Rhetoric uses choices like repetition and appeals to audience values.', 'Build a claim, an example and an explanation of its effect.',
      ['What helps support a point?', 'A relevant example', 'An unrelated title', 'An empty page', 'A page number'], ['Which appeal emphasizes emotion?', 'Pathos', 'Logos', 'Chronology', 'Syntax']],
    literature: ['Literature', 'Readers look for clues about a character and what a story might mean.', 'A motif is a repeated element. Its changing context can reinforce or complicate a theme.', 'Compare the repeated image across two scenes and propose a theme.',
      ['Which detail can tell you how a character feels?', 'What they say and do', 'The cover price', 'The book’s weight', 'The last page number'], ['What distinguishes a motif from a theme?', 'A motif is a repeated element; a theme is an idea', 'They always mean the same thing', 'A motif is always the author’s name', 'A theme is the page layout']],
    grammar: ['Grammar', 'A sentence can name someone or something and tell what they do.', 'An independent clause can stand alone. A subordinate clause adds context and depends on a main clause.', 'Combine a main clause and a reason, then reverse their order.',
      ['Which word names an action?', 'runs', 'table', 'blue', 'quiet'], ['Which is an independent clause?', 'The sun appeared.', 'When the sun appeared', 'Beyond the last hill', 'Before dawn']]
  },
  history: {
    ancient: ['Ancient Civilizations', 'Early farming communities often settled near rivers because people and crops needed water.', 'Irrigation and food surpluses supported urban growth. Written records preserve some people’s activities better than others.', 'Compare Egypt, Mesopotamia and the Indus Valley using the evidence cards.',
      ['Which river supported ancient Egypt?', 'Nile', 'Thames', 'Amazon', 'Rhine'], ['What can grain tax records help establish?', 'How authorities collected and managed food', 'Exactly how every farmer felt', 'Every event in every city', 'Today’s crop yields']],
    wars: ['World Wars', 'The two world wars involved many countries. Letters and records help explain what people experienced.', 'Separate immediate triggers from longer-term factors. Compare official records with accounts of civilian and military experiences.', 'Select an event and identify who produced the source and why.',
      ['Which happened first?', 'The First World War', 'The Second World War', 'The year 1945', 'The postwar United Nations'], ['Which could be a primary source for civilians in 1940?', 'A letter written by a civilian in 1940', 'A recent historical movie', 'A textbook printed today', 'An unrelated map']],
    modern: ['Modern History', 'Recent history shows how people changed governments, workplaces and communities.', 'Assess political change by separating long-term organizing, immediate decisions, and their impact on different groups.', 'Compare three moments of modern change and identify continuity as well as change.',
      ['What helps place changes in order?', 'A dated timeline', 'A random list', 'A temperature chart', 'A blank map'], ['What is continuity in historical analysis?', 'Something that persists across change', 'The exact opposite of evidence', 'An immediate trigger', 'A completely new policy']]
  },
  geography: {
    landforms: ['Physical Landforms', 'Mountains, valleys and coastlines are different shapes on Earth’s surface.', 'Tectonic uplift, erosion and deposition change landforms across different timescales.', 'Select the Andes and Himalaya on the map and compare how plate boundaries shape them.',
      ['Which is a high landform?', 'A mountain', 'A puddle', 'An ocean current', 'A cloud'], ['What contributes to Andes volcanism?', 'Oceanic plate subduction', 'Seasonal winds', 'Ice melt alone', 'Rivers everywhere flowing uphill']],
    climate: ['Climate & Biomes', 'Some places are hot and wet, while others get very little rain.', 'Long-term patterns of temperature and precipitation influence vegetation and the distribution of biomes.', 'Compare the climates of the Amazon, Sahara and Greenland on the map.',
      ['Which biome usually gets the most rain?', 'Tropical rainforest', 'Hot desert', 'Polar desert', 'Dry steppe'], ['What distinguishes climate from weather?', 'Climate describes long-term patterns', 'Climate is one afternoon’s conditions', 'Weather averages centuries', 'Climate excludes precipitation']],
    people: ['Human Geography', 'People often build settlements near water, jobs and routes for travel.', 'Accessibility, infrastructure and environmental risk affect uneven settlement patterns and migration.', 'Compare three settlement cases and distinguish a benefit from a risk.',
      ['Which can help a town trade?', 'A transport route', 'Closing all roads', 'Removing every shop', 'A higher page number'], ['What is a migration push factor?', 'A condition that encourages people to leave', 'A benefit that draws people to a destination', 'A method for measuring rainfall', 'A type of climate zone']]
  },
  django: {
    setup: ['Environment Setup', 'Give your project its own space for Python packages.', 'A virtual environment isolates the interpreter’s packages. Record dependencies so another person can rebuild the environment.', 'Create and activate a virtual environment, install Django, then check the version.',
      ['What groups packages for one project?', 'A virtual environment', 'A browser tab', 'A CSS class', 'A SQL row'], ['Why record dependencies?', 'To reproduce the environment', 'To encrypt passwords', 'To replace migrations', 'To store account sessions']],
    structure: ['Project vs. App Structure', 'A project is the whole site. An app handles one part of it.', 'Project settings wire together reusable apps. apps.py configures an app and INSTALLED_APPS registers it.', 'Create a project and a lessons app, then register the app in settings.',
      ['Which can contain multiple apps?', 'A project', 'A single field', 'A request string', 'A password validator'], ['Where do you register an app?', 'INSTALLED_APPS', 'ALLOWED_HOSTS', 'DATABASE_URL', 'STATIC_URL']],
    routing: ['URL Routing', 'A route is an address pattern that points to code.', 'Named URL patterns let templates reverse URLs. A path converter validates and passes an argument to a view.', 'Trace an integer ID from the URL pattern to the view argument.',
      ['What matches an incoming address?', 'A URL pattern', 'A database password', 'A CSS color', 'A template comment'], ['What does <int:pk> capture?', 'An integer passed as pk', 'A cookie', 'A stylesheet', 'An unrestricted string']],
    mvt: ['Views & Templates (MVT)', 'A view decides what to show, and a template arranges the page.', 'The view gathers model data, passes template context, and returns a rendered response.', 'Trace where the lesson title is queried, placed into context, and rendered.',
      ['Which component prepares the HTML layout?', 'Template', 'Password hash', 'SQLite journal', 'Session key'], ['What is context?', 'Values supplied to the template', 'A DNS record', 'A password policy', 'A storage bucket']],
    models: ['Models & Migrations', 'A model describes what the site stores.', 'A migration records schema changes. makemigrations writes a migration and migrate applies it to the selected database.', 'Add a field, generate a migration and inspect the migration plan.',
      ['What describes a field on a stored record?', 'A model', 'A browser extension', 'A style sheet', 'A URL fragment'], ['Which command applies schema changes?', 'python manage.py migrate', 'python manage.py startapp', 'python manage.py shell', 'python manage.py test']],
    admin: ['Django Admin', 'The admin gives authorized staff a place to manage records.', 'Register models with ModelAdmin and grant users only the permissions required for their work.', 'Create a local superuser and register a model with useful list columns.',
      ['Who should manage private records?', 'Authorized staff', 'Any anonymous visitor', 'A CSS selector', 'Every browser'], ['How can ModelAdmin improve a record list?', 'Choose columns with list_display', 'Disable all templates', 'Remove every permission', 'Put credentials in JavaScript']],
    forms: ['Forms & CSRF', 'A form collects answers. The server checks what was submitted.', 'Validate with is_valid() before using cleaned_data. Django’s CSRF middleware and template token protect normal POST forms.', 'Submit an invalid form, inspect the error, then add a valid value and retry.',
      ['Where should submitted data be checked?', 'On the server', 'Only in a heading', 'Only after deleting the database', 'Only in a screenshot'], ['What should a Django HTML POST form include?', 'A CSRF token', 'A public database password', 'A raw session ID', 'A CSS reset']],
    auth: ['Built-in Authentication', 'A login helps the site recognize who is using it.', 'AuthenticationForm validates credentials, login() establishes a session, and login_required protects views. TOTP adds a separate verification step.', 'Walk through credential validation, TOTP enrollment, protected home and POST logout.',
      ['What does a password help prove?', 'Who is signing in', 'What color the page is', 'Where a CSS file is', 'How many rows exist'], ['What does @login_required verify?', 'The request has an authenticated user', 'The CSS loaded', 'The password is in the URL', 'The user is necessarily a superuser']],
    neon: ['Connecting Neon Postgres', 'A development database gives you a separate place to practise.', 'Use a pooled Neon development endpoint in an ignored environment file. Check the endpoint before applying migrations.', 'Select an isolated development branch, load its URL through an environment variable, and verify the connection before migrating.',
      ['Where should a private database URL go?', 'An ignored local environment file', 'A public HTML page', 'A shared screenshot', 'A commit message'], ['Why use a separate development branch?', 'To isolate migrations and test data from production', 'To give every visitor admin access', 'To remove the need for passwords', 'To skip all schema changes']]
  }
};

const courseExamples = {
  setup: [['Install', 'python3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install "Django>=5.2,<5.3"\npython -m django --version', 'Activate the environment before installing or running project commands.']],
  structure: [['Create', 'django-admin startproject config .\npython manage.py startapp lessons', 'The config package is the project. The lessons folder is a reusable app.'], ['Register', '# config/settings.py\nINSTALLED_APPS += ["lessons.apps.LessonsConfig"]', 'Registration lets Django discover app models and templates.']],
  routing: [['Route', 'path("lessons/<int:pk>/", views.lesson, name="lesson")', 'Put the pattern inside urlpatterns. pk arrives as an integer.'], ['Reverse', '{% url "lesson" item.pk %}', 'The template refers to the route by name.']],
  mvt: [['View', 'from django.shortcuts import get_object_or_404, render\nfrom .models import Lesson\n\ndef lesson(request, pk):\n    item = get_object_or_404(Lesson, pk=pk)\n    return render(request, "lesson.html", {"item": item})', 'The view handles a missing lesson with an HTTP 404.'], ['Template', '<h1>{{ item.title }}</h1>', 'Django substitutes the title and escapes HTML by default.']],
  models: [['Model', 'from django.db import models\n\nclass Lesson(models.Model):\n    title = models.CharField(max_length=120)', 'This defines the schema in Python.'], ['Migrate', 'python manage.py makemigrations lessons\npython manage.py migrate --plan\npython manage.py migrate', 'Review the plan before applying it to a development database.']],
  admin: [['Register', 'from django.contrib import admin\nfrom .models import Lesson\n\n@admin.register(Lesson)\nclass LessonAdmin(admin.ModelAdmin):\n    list_display = ("id", "title")', 'The model is manageable from Django’s staff interface.'], ['Run locally', 'python manage.py createsuperuser\npython manage.py runserver', 'On a standard project the admin interface is at /admin/.']],
  forms: [['Validate', 'form = LessonForm(request.POST)\nif form.is_valid():\n    form.save()', 'Use this for a POST request with a ModelForm. Render form errors when validation fails.'], ['Template', '<form method="post">\n  {% csrf_token %}\n  {{ form.as_p }}\n  <button type="submit">Save</button>\n</form>', 'The token ties this form submission to the browser’s CSRF cookie.']],
  auth: [['Credentials', 'form = AuthenticationForm(request, data=request.POST)\nif form.is_valid():\n    return begin_verification(request, form.get_user())', 'Verify the second factor before calling login() in this companion project.'], ['Protect', '@login_required\ndef home(request):\n    return render(request, "home.html")', 'Anonymous requests are redirected to sign-in. Use POST and a CSRF token for logout.']],
  neon: [['Settings', 'from pathlib import Path\nimport os\nimport dj_database_url\nfrom dotenv import load_dotenv\n\nload_dotenv(Path(BASE_DIR) / ".env.local")\nurl = os.getenv("DATABASE_URL")\nif url:\n    DATABASES["default"] = dj_database_url.parse(url, conn_max_age=0, ssl_require=True)\n    DATABASES["default"]["DISABLE_SERVER_SIDE_CURSORS"] = True', 'Keep the URL outside source control. This is a snippet for settings with an existing SQLite default.'], ['Verify & migrate', 'python manage.py check_database --require-neon\npython manage.py migrate --plan\npython manage.py migrate', 'Run these in the Nexora companion after confirming the branch is development.']]
};

const courseBuild = {
  setup: 'Build a lesson library as you go. Start in an empty folder and check Django’s version inside the virtual environment.',
  structure: 'Create the project and app inside that folder. Register lessons, then run manage.py check to verify the setup.',
  routing: 'Add a lessons URL pattern and link to it by name. Try an invalid address to see how route matching works.',
  mvt: 'Start with a context dictionary containing sample data. Then connect the view to the Lesson model from the next module.',
  models: 'Create two Lesson records in the Django shell. Open your detail URL for an existing record and for one that does not exist.',
  admin: 'Open the admin with a local superuser, add a lesson and confirm that the public detail page shows it.',
  forms: 'Add a staff-only lesson form. Test an empty title, a valid title, and a POST without a CSRF token.',
  auth: 'Protect a lesson-writing view. Test that anonymous requests redirect, then sign in and verify that a permitted student can reach it.',
  neon: 'Repeat your migrations and lesson-record exercise on an isolated Neon development branch. Verify the new record after restarting Django.'
};
