<!doctype html>
<html>
    <head>
    <meta content="text/html;charset=utf-8" http-equiv="Content-Type">
<meta content="utf-8" http-equiv="encoding">
<title>controller</title></head>
    <body>
        <?php
        $testInput = $_GET['testInput'] ?? '';
        print('Input : ' . htmlspecialchars($testInput, ENT_QUOTES, 'UTF-8'));
        ?>
    </body>
</html>
