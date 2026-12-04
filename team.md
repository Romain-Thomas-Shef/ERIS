---
layout: page
title: Team
permalink: /team/
---
Our team manages and works in different kinds of RSE setup (central, embedded and hybrid), so we know first-hand how these models operate and what data they hold. With the Chair of The Hidden REF on the team, ERIS builds directly on existing efforts to get non-traditional research roles recognised.

<ul class="team">
{% for person in site.data.team %}
  <li>
    <h3>{{ person.name }}</h3>
    <p class="meta">{{ person.role }} · {{ person.org }}</p>
    <p>{{ person.bio }}</p>
    {% if person.email %}<p class="email"><a href="mailto:{{ person.email }}">{{ person.email }}</a></p>{% endif %}
  </li>
{% endfor %}
</ul>

ERIS is funded as a pilot project by the DisCouRSE network (Round 2).
