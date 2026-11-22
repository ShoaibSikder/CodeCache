from django.db import migrations, models


def classify_catalog(apps, schema_editor):
    entries = apps.get_model('languages', 'Language').objects.using(schema_editor.connection.alias)
    groups = {
        'framework': 'react reactjs vue vuejs angular django flask fastapi express expressjs nextjs nuxt svelte spring springboot laravel rails dotnet nodejs flutter tailwindcss',
        'database': 'postgresql postgres mysql mariadb sqlite mongodb redis oracle sqlserver cassandra dynamodb',
        'os': 'linux ubuntu debian fedora archlinux windows macos unix freebsd android ios',
    }
    aliases = {alias: category for category, names in groups.items() for alias in names.split()}
    for pk, slug, name in entries.values_list('pk', 'slug', 'name'):
        for value in (slug, name):
            category = aliases.get(''.join(char for char in value.lower() if char.isalnum()))
            if category:
                entries.filter(pk=pk).update(category=category)
                break


class Migration(migrations.Migration):
    dependencies = [('languages', '0001_initial')]
    operations = [
        migrations.AddField(
            model_name='language', name='category',
            field=models.CharField(max_length=12, default='language', choices=[
                ('language', 'Language'), ('framework', 'Framework'),
                ('database', 'Database'), ('os', 'Operating system'),
            ]),
        ),
        migrations.RunPython(classify_catalog, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name='language',
            constraint=models.CheckConstraint(
                check=models.Q(category__in=['language', 'framework', 'database', 'os']),
                name='valid_catalog_category',
            ),
        ),
    ]
