// German, English, Russian. Contact information is taken from the portfolio's existing Impressum.
export const owner = 'Oleksandr Izotov'
export const email = 'oleksandr@izotov.dev'
export const phone = '+49 151 72447262'
export const location = ['Schwäbisch Hall, Deutschland', 'Schwäbisch Hall, Germany', 'Schwäbisch Hall, Германия']
export const pages = {
  impressum: {
    title: 'Impressum',
    lead: ['Persönliches Portfolio von Oleksandr Izotov', 'Legal notice for the portfolio of Oleksandr Izotov', 'Сведения о владельце портфолио'],
    chapters: [
      ['kontakt', ['Anbieter und Kontakt', 'Owner and contact', 'Владелец и контакты'], 'contact'],
      ['portfolio', ['Über diese Website', 'About this site', 'Об этом сайте'],
        ['Hier zeige ich eigene Softwareprojekte und beschreibe meine Arbeit. Ich betreibe dieses Portfolio als persönliches Projekt. Für Fragen zu meinen Projekten, Stellenangeboten oder einer Zusammenarbeit erreichst du mich per E-Mail oder telefonisch.',
         'I run this personal portfolio to show my software projects and explain my work. You can email or call me about a project, a job opportunity or a collaboration.',
         'В этом личном портфолио я показываю свои проекты и рассказываю, как они устроены. Если хочешь обсудить проект, вакансию или совместную работу, напиши мне или позвони.']],
      ['inhalte', ['Verantwortung für Inhalte', 'Responsibility for content', 'Ответственность за материалы'],
        ['Für die eigenen Inhalte dieser Website bin ich, Oleksandr Izotov, verantwortlich. Die interaktiven Beispiele zeigen ausgewählte Funktionen der Projekte. Sie bilden den aktuellen Betriebszustand der Dienste nicht ab.',
         'I, Oleksandr Izotov, am responsible for my own content on this site. The interactive examples demonstrate selected features of my projects. They do not report the current status of the services.',
         'За свои материалы на этом сайте отвечаю я, Олександр Изотов. Интерактивные примеры показывают отдельные функции проектов. По ним нельзя судить о текущем состоянии сервисов.'],
        ['Ich prüfe die Inhalte vor der Veröffentlichung. Falls dir ein Fehler oder eine mögliche Rechtsverletzung auffällt, schick mir bitte den Link zur betreffenden Seite und eine kurze Beschreibung.',
         'I check the content before publishing it. If you spot an error or a possible infringement, please send me the page link and a short description.',
         'Я проверяю материалы перед публикацией. Если заметишь ошибку или возможное нарушение прав, пришли ссылку на страницу и короткое описание.']],
      ['links', ['Externe Links', 'External links', 'Внешние ссылки'],
        ['Für Inhalte auf verlinkten Websites sind deren jeweilige Betreiber verantwortlich. Ich habe keinen Einfluss auf spätere Änderungen dieser Seiten. Hinweise auf rechtswidrige Inhalte prüfe ich und entferne betroffene Links bei Bedarf.',
         'The operators of linked websites are responsible for their content. I have no control over changes they make. I review reports of unlawful content and remove affected links when appropriate.',
         'За содержание внешних сайтов отвечают их владельцы. Я не контролирую изменения на этих сайтах. Если мне сообщат о незаконном содержании, я проверю страницу и при необходимости удалю ссылку.']]
    ]
  },
  datenschutz: {
    title: 'Datenschutz',
    lead: ['Wie ich mit deinen Daten umgehe', 'Privacy notice for this portfolio', 'Как обрабатываются твои данные'],
    chapters: [
      ['ueberblick',['Überblick','Overview','Обзор'],
        ['Diese Erklärung gilt für mein Portfolio unter izotov.dev. Es enthält keine Werbung, keine Analysewerkzeuge und keine Tracking-Pixel. Schriften, Bilder, Videos und Skripte kommen vom eigenen Server, nicht von Drittanbietern.',
         'This notice covers my portfolio at izotov.dev. It contains no advertising, analytics tools or tracking pixels. Fonts, images, videos and scripts come from my own server, not from third parties.',
         'Эта информация относится к моему портфолио на izotov.dev. Здесь нет рекламы, аналитики и пикселей отслеживания. Шрифты, изображения, видео и скрипты загружаются с моего сервера, а не со сторонних сервисов.'],
        ['Die interaktiven Beispiele laufen im Browser. Wenn du einen Termin verschiebst oder eine Route auf dem Globus auswählst, sendet das Portfolio diese Eingaben an keinen Server. Beim Neuladen werden die Beispiele zurückgesetzt.',
         'The demos run in your browser. The portfolio sends no booking changes or route selections to a server. Reloading the page resets the demos.',
         'Демонстрации работают в браузере. Если ты перенесёшь запись в расписании или выберешь маршрут на глобусе, портфолио не отправит эти действия на сервер. При перезагрузке примеры вернутся в исходное состояние.']],
      ['verantwortlich',['Verantwortlicher','Data controller','Оператор данных'],'contact'],
      ['hosting',['Hosting und Server-Logs','Hosting and server logs','Хостинг и журналы сервера'],
        ['Die Website liegt auf einem gemieteten Server der HOSTKEY B.V. in einem Rechenzentrum in Island, also im Europäischen Wirtschaftsraum. Anfragen erreichen den Server über Cloudflare. Cloudflare liefert die Seiten aus und schützt sie vor Angriffen. Dabei verarbeitet Cloudflare deine IP-Adresse, den Zeitpunkt, die angeforderte Seite und Browserinformationen und kann technisch notwendige Sicherheits-Cookies setzen.',
         'The site runs on a server rented from HOSTKEY B.V. in a data centre in Iceland, inside the European Economic Area. Requests reach the server through Cloudflare, which delivers the pages and protects them from attacks. Cloudflare processes your IP address, the time, the page requested and browser information, and may set cookies that are needed for security.',
         'Сайт работает на арендованном сервере HOSTKEY B.V. в дата-центре в Исландии, то есть в Европейской экономической зоне. Запросы приходят на сервер через Cloudflare. Cloudflare доставляет страницы и защищает их от атак. При этом он обрабатывает IP-адрес, время запроса, адрес страницы и сведения о браузере и может устанавливать технически необходимые cookie для защиты.'],
        ['Der Webserver schreibt bei jedem Abruf einen Eintrag ins Zugriffsprotokoll: IP-Adresse, Datum und Uhrzeit, angeforderte Adresse, Statuscode, übertragene Datenmenge, verweisende Seite und Browserkennung. Ich nutze das Protokoll nur, um Fehler zu finden und Missbrauch abzuwehren. Nach 14 Tagen wird es automatisch gelöscht. Rechtsgrundlage ist mein berechtigtes Interesse an einem sicheren und funktionierenden Betrieb (Art. 6 Abs. 1 lit. f DSGVO).',
         'For every request the web server writes an access log entry: IP address, date and time, requested address, status code, amount of data sent, referring page and browser identifier. I use the log only to find errors and fend off abuse. It is deleted automatically after 14 days. The legal basis is my legitimate interest in running the site securely and reliably (Art. 6(1)(f) GDPR).',
         'При каждом запросе веб-сервер записывает в журнал IP-адрес, дату и время, запрошенный адрес, код ответа, объём переданных данных, страницу, с которой пришёл переход, и данные браузера. Я использую журнал только для поиска ошибок и защиты от злоупотреблений. Через 14 дней записи удаляются автоматически. Основание — мой законный интерес в безопасной и стабильной работе сайта (ст. 6, п. 1, подп. f GDPR).'],
        ['Cloudflare, Inc. hat ihren Sitz in den USA. Eine Übermittlung dorthin ist möglich. Cloudflare ist nach dem EU-US Data Privacy Framework zertifiziert. Einzelheiten zu Speicherdauer und Schutzmaßnahmen findest du in den Hinweisen der Anbieter.',
         'Cloudflare, Inc. is based in the United States, so data may be transferred there. Cloudflare is certified under the EU-US Data Privacy Framework. The providers’ notices explain retention and safeguards.',
         'Компания Cloudflare, Inc. находится в США, поэтому данные могут передаваться туда. Cloudflare сертифицирована по EU-US Data Privacy Framework. Сроки хранения и меры защиты описаны в политиках провайдеров.'], 'providers'],
      ['sprache',['Sprache im Browser','Language preference','Язык в браузере'],
        ['Wenn du eine Sprache auswählst, speichert das Portfolio nur das Sprachkürzel unter <code>pulse-lang</code> im lokalen Speicher deines Browsers. So bleibt deine Auswahl beim nächsten Besuch erhalten. Der Eintrag enthält keine Nutzerkennung. Er bleibt bestehen, bis du ihn überschreibst oder die Website-Daten löschst.',
         'When you choose a language, the portfolio saves just its code as <code>pulse-lang</code> in your browser’s local storage. This remembers your choice for your next visit. The entry contains no user ID and stays until you change it or clear site data.',
         'Когда ты выбираешь язык, портфолио сохраняет только его код в локальном хранилище браузера под ключом <code>pulse-lang</code>. При следующем визите сайт откроется на выбранном языке. Запись не содержит идентификатора пользователя и хранится до смены языка или удаления данных сайта.'], 'clear'],
      ['kontakt',['Kontakt und Links','Contact and links','Связь и ссылки'],
        ['Der E-Mail-Link öffnet dein E-Mail-Programm. Erst wenn du eine Nachricht sendest, erhalte ich über die beteiligten Mailanbieter deine Adresse, gegebenenfalls deinen Namen und den Inhalt deiner Nachricht. Die Angaben sind freiwillig. Ohne Rückadresse kann ich nicht antworten.',
         'The email link opens your mail app. Only when you send a message do I receive your address, your name if supplied, and the message through the email providers involved. These details are voluntary. I need a reply address to respond.',
         'Ссылка на почту открывает почтовое приложение. Только после отправки письма я получу через почтовые сервисы твой адрес, имя, если оно указано, и текст сообщения. Эти сведения ты передаёшь добровольно. Для ответа мне нужен обратный адрес.'],
        ['Ich nutze die Angaben, um deine Anfrage zu beantworten (berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO). Geht es um einen Vertrag mit dir oder um vorvertragliche Schritte auf deine Anfrage, gilt Art. 6 Abs. 1 lit. b DSGVO. Ich bewahre die Korrespondenz so lange auf, wie es für die Bearbeitung und Rückfragen erforderlich ist. Gesetzliche Aufbewahrungspflichten bleiben unberührt.',
         'I use these details to respond to your enquiry (legitimate interest under Art. 6(1)(f) GDPR). Art. 6(1)(b) GDPR applies when the message concerns a contract with you or steps you request before entering a contract. I keep correspondence as long as needed for the enquiry and follow-up, or longer if required by law.',
         'Я использую эти сведения для ответа на запрос (законный интерес по ст. 6, п. 1, подп. f GDPR). Если речь о договоре с тобой или о действиях по твоей просьбе до заключения договора, применяется подп. b того же пункта. Переписка хранится столько, сколько нужно для ответа и уточнений, или дольше, если этого требует закон.'],
        ['GitHub, LinkedIn, Telegram und die Projektseiten öffnen sich über externe Links. Es gibt kein Formular, das Nachrichten automatisch an Telegram weiterleitet. Beim Öffnen eines Links gelten die Datenschutzbestimmungen der jeweiligen Zielseite.',
         'GitHub, LinkedIn, Telegram and the project sites are external links. There is no form that automatically forwards messages to Telegram. When you open a link, the destination site’s privacy policy applies.',
         'GitHub, LinkedIn, Telegram и сайты проектов открываются по внешним ссылкам. Здесь нет формы, которая автоматически пересылает сообщения в Telegram. После перехода действует политика конфиденциальности соответствующего сайта.']],
      ['rechte',['Deine Rechte','Your rights','Твои права'],
        ['Je nach den gesetzlichen Voraussetzungen hast du das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15–20 DSGVO). Wende dich dafür an {email}.',
         'Subject to the applicable conditions, you can request access, correction, erasure, restriction of processing and data portability (Arts. 15–20 GDPR). You can reach me at {email}.',
         'При выполнении предусмотренных законом условий ты можешь запросить доступ к данным, их исправление, удаление, ограничение обработки или перенос (ст. 15–20 GDPR). Напиши на {email}.'],
        ['<strong>Widerspruchsrecht</strong>Bei einer Verarbeitung auf Grundlage berechtigter Interessen kannst du aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).',
         '<strong>Right to object</strong>When processing relies on legitimate interests, you can object at any time on grounds relating to your particular situation (Art. 21 GDPR).',
         '<strong>Право на возражение</strong>Если основанием обработки служит законный интерес, ты можешь в любой момент возразить по причинам, связанным с твоей конкретной ситуацией (ст. 21 GDPR).'],
        ['Du kannst dich bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO), zum Beispiel beim Landesbeauftragten für den Datenschutz und die Informationsfreiheit Baden-Württemberg.',
         'You can lodge a complaint with a data protection authority (Art. 77 GDPR), for example the State Commissioner for Data Protection and Freedom of Information in Baden-Württemberg.',
         'Ты можешь подать жалобу в надзорный орган по защите данных (ст. 77 GDPR), например уполномоченному по защите данных и свободе информации земли Баден-Вюртемберг.'], 'authority']
    ]
  }
}

