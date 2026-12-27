# Wrapped dla sezonu 4

Trasa `/dramaafera/user/[nick]/wrapped` korzysta z profilu gracza. Link pojawia się dla aktywnego wpisu w tabeli `wrapped_access`. Serwer zwraca jedną historię po sprawdzeniu nicku, sezonu i skrótu hasła. Hasło daje dostęp każdemu, kto je zna. Odświeżenie strony wymaga ponownego wpisania hasła.

## Przygotowanie nowego kompletu lokalnie

Po migracjach lokalnych uruchom `node scripts/prepare-wrapped.mjs /prywatny/season4.json /prywatny/nowy-katalog`. JSON to tablica 33 obiektów Story zgodnych z plikiem types.ts. Użyj nowego katalogu poza repozytorium i poza katalogami udostępnianymi przez HTTP. Skrypt nie nadpisze istniejącego kompletu w D1.

- `wrapped-4.csv` zawiera nick, docelowy URL i hasło do indywidualnej wysyłki. Przechowuj go w bezpiecznym miejscu. D1 nie pozwala odzyskać hasła ze skrótu.
- `wrapped-4.sql` zawiera prywatne historie oraz skróty. Przechowuj go poza Git. Korzystaj z pliku z tego samego kompletu co CSV.

## Wdrożenie po uzyskaniu zgody

1. Sprawdź docelową bazę, istniejące migracje oraz brak wcześniejszych wpisów sezonu 4. Zastosuj migrację 0017 przed publikacją aplikacji.
2. Zaimportuj prywatny plik SQL do tej samej bazy. Nie uruchamiaj ponownie generatora dla przygotowanego CSV.
3. Opublikuj aplikację, usuń z cache dotychczasowe `/wrapped.html` i sprawdź, czy stary adres zwraca 404. Poprzednie wersje mogą nadal istnieć w historii Git lub w pobranych kopiach.
4. Sprawdź dostęp prawidłowym i cudzym hasłem. Dopiero wtedy przekaż każdemu graczowi jego własny wiersz z CSV w prywatnej wiadomości.

Aby unieważnić dostęp, ustaw deletedAt dla odpowiedniego wpisu sezonu i nicku. Do zmiany hasła użyj nowego losowego tokenu z D1 i zapisz tylko jego SHA-256 zgodnie ze skryptem.
